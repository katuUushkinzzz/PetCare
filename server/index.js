import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { createPool } from './db.js'
import { createAuthHandler } from './auth.js'
import { createAccountHandler } from './account.js'
import { createFavoritesHandler } from './favorites.js'
import { createCartHandler } from './cart.js'
import { createOrdersHandler } from './orders.js'
import { createAdminOrdersHandler } from './admin-orders.js'
import { listShelters, setFeaturedShelter, addShelterNeed } from './shelters.js'
import { adminProducts } from './admin-products.js'
import { productArticle } from '../src/productArticle.js'

const pool = createPool()
const handleAuth = createAuthHandler(pool)
const handleAccount = createAccountHandler(pool)
const handleFavorites = createFavoritesHandler(pool)
const handleCart = createCartHandler(pool)
const handleOrders = createOrdersHandler(pool)
const handleAdminOrders = createAdminOrdersHandler(pool)
const port = Number(process.env.PETCARE_API_PORT ?? 3001)
const imageTypes = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml' }

function withArticle(product) {
  return { ...product, article: productArticle(product.sku, product.id) }
}

const productFields = `
  p.id, p.sku, p.name, (p.price * 100)::double precision AS "priceKopecks",
  (
    SELECT image.image_url
    FROM public.product_images AS image
    WHERE image.product_id = p.id
    ORDER BY image.sort_order
    LIMIT 1
  ) AS "imageUrl",
  p.description, p.attributes AS characteristics,
  category.name AS category, brand.name AS brand, p.country,
  p.created_at AS "createdAt", p.is_markdown AS "isMarkdown",
  p.old_price IS NOT NULL AS "hasDiscount",
  stock.quantity > stock.reserved_quantity AS "inStock",
  ARRAY(
    SELECT pet.name
    FROM public.product_pet_types AS link
    JOIN public.pet_types AS pet ON pet.id = link.pet_type_id
    WHERE link.product_id = p.id
    ORDER BY pet.name
  ) AS "petTypes"
`

const productTables = `
  FROM public.products AS p
  JOIN public.categories AS category ON category.id = p.category_id
  LEFT JOIN public.brands AS brand ON brand.id = p.brand_id
  LEFT JOIN public.inventory AS stock ON stock.product_id = p.id
`

const server = createServer(async (request, response) => {
  const send = (status, data) => {
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
    response.end(JSON.stringify(data))
  }

  const { pathname, searchParams } = new URL(request.url, 'http://localhost')
  if (pathname.startsWith('/api/auth/')) return handleAuth(pathname, request, response, send)
  if (pathname === '/api/account' || pathname.startsWith('/api/account/')) {
    return handleAccount(pathname, request, response, send)
  }
  if (pathname === '/api/favorites' || pathname.startsWith('/api/favorites/')) {
    return handleFavorites(pathname, request, response, send)
  }
  if (pathname === '/api/cart' || pathname.startsWith('/api/cart/')) {
    return handleCart(pathname, request, response, send)
  }
  if (pathname === '/api/orders') return handleOrders(request, response, send, searchParams.get('scope') === 'help')
  if (pathname === '/api/admin/orders' || pathname.startsWith('/api/admin/orders/')) {
    return handleAdminOrders(pathname, request, response, send)
  }
  if (pathname === '/api/admin/products') return adminProducts(pool, request, response, send)
  if (pathname === '/api/admin/shelter-needs') return addShelterNeed(pool, request, send)
  if (pathname === '/api/admin/featured-shelter') return setFeaturedShelter(pool, request, send)
  if (pathname === '/api/shelters') {
    if (request.method === 'GET') return listShelters(pool, send)
    response.setHeader('Allow', 'GET')
    return send(405, { error: 'Method not allowed' })
  }
  const imageMatch = /^\/api\/product-images\/((?:(?:catalog-extra|catalog-variants)\/\d+|(?:catalog|product)-[a-z0-9-]+)\.(jpg|png|webp))$/.exec(pathname)
    ?? /^\/api\/shelter-images\/(shelter-(?:photo|red-pine|iskra|kozhukhovo)\.(jpg|svg))$/.exec(pathname)
  if (imageMatch && request.method === 'GET') {
    try {
      const image = await readFile(new URL(`../src/assets/${imageMatch[1]}`, import.meta.url))
      response.writeHead(200, { 'Content-Type': imageTypes[imageMatch[2]] })
      return response.end(image)
    } catch (error) {
      return send(error.code === 'ENOENT' ? 404 : 500, { error: 'Image unavailable' })
    }
  }
  const productMatch = /^\/api\/products\/([^/]+)$/.exec(pathname)
  if (pathname !== '/api/products' && !productMatch) {
    return send(404, { error: 'Route not found' })
  }
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET')
    return send(405, { error: 'Method not allowed' })
  }

  let id
  if (productMatch) {
    try {
      id = decodeURIComponent(productMatch[1])
    } catch {
      return send(400, { error: 'Invalid product ID' })
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(id)) {
      return send(400, { error: 'Invalid product ID' })
    }
  }

  try {
    if (id) {
      const { rows } = await pool.query(
        `SELECT ${productFields},
                ARRAY(SELECT image_url FROM public.product_images WHERE product_id = p.id ORDER BY sort_order) AS "imageUrls"
         ${productTables} WHERE p.is_active AND p.sku = $1`,
        [id],
      )
      return rows.length
        ? send(200, withArticle(rows[0]))
        : send(404, { error: 'Product not found' })
    }

    const catalogOnly = searchParams.get('scope') === 'catalog'
    const { rows } = catalogOnly ? await pool.query(
      `WITH ranked AS (
         SELECT id, row_number() OVER (PARTITION BY category_id ORDER BY
           (sku LIKE 'custom-%') DESC, CASE WHEN sku LIKE 'custom-%' THEN id END DESC, id) AS position
         FROM public.products
         WHERE is_active AND sku NOT LIKE 'help-%' AND sku NOT LIKE 'hit-%'
       )
       SELECT ${productFields} ${productTables} JOIN ranked ON ranked.id = p.id
       WHERE ranked.position <= 5 ORDER BY (p.sku LIKE 'custom-%') DESC, p.id LIMIT 100`,
    ) : await pool.query(
      `SELECT ${productFields} ${productTables} WHERE p.is_active AND p.sku NOT LIKE 'help-%' ORDER BY p.id`,
    )
    return send(200, rows.map(withArticle))
  } catch (error) {
    console.error('Catalog query failed:', error.message)
    return send(500, { error: 'Catalog unavailable' })
  }
})

pool.on('error', error => console.error('PostgreSQL connection error:', error.message))
server.listen(port, '127.0.0.1', () => {
  console.log(`PetCare API listening at http://127.0.0.1:${server.address().port}`)
})
