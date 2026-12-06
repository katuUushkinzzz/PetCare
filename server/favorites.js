import { findSessionUser } from './auth.js'

export function createFavoritesHandler(pool) {
  return async function handleFavorites(path, request, response, send) {
    response.setHeader('Cache-Control', 'no-store')
    const product = /^\/api\/favorites\/([a-zA-Z0-9_-]{1,128})$/.exec(path)
    const methods = product ? ['PUT', 'DELETE'] : path === '/api/favorites' ? ['GET'] : []
    if (!methods.length) return send(404, { error: 'Товар не найден' })
    if (!methods.includes(request.method)) {
      response.setHeader('Allow', methods.join(', '))
      return send(405, { error: 'Метод не поддерживается' })
    }
    if (request.method !== 'GET' && request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
      return send(415, { error: 'Ожидается запрос в формате JSON' })
    }

    try {
      const user = await findSessionUser(pool, request)
      if (!user) return send(401, { error: 'Войдите снова, чтобы пользоваться избранным' })

      if (request.method === 'GET') {
        const { rows } = await pool.query(
          `SELECT p.sku FROM public.favorites AS f
           JOIN public.products AS p ON p.id = f.product_id
           WHERE f.user_id = $1 AND p.is_active
           ORDER BY f.created_at, f.product_id`, [user.id],
        )
        return send(200, { favorites: rows.map(row => row.sku) })
      }

      const sku = product[1]
      if (request.method === 'PUT') {
        const { rowCount } = await pool.query(
          `WITH product AS (
             SELECT id FROM public.products WHERE sku = $2 AND is_active
           ), added AS (
             INSERT INTO public.favorites (user_id, product_id)
             SELECT $1, id FROM product ON CONFLICT DO NOTHING
           )
           SELECT id FROM product`, [user.id, sku],
        )
        return rowCount
          ? send(200, { sku, favorite: true })
          : send(404, { error: 'Этот товар пока недоступен для избранного' })
      }

      await pool.query(
        `DELETE FROM public.favorites AS f USING public.products AS p
         WHERE f.product_id = p.id AND f.user_id = $1 AND p.sku = $2`, [user.id, sku],
      )
      return send(200, { sku, favorite: false })
    } catch (error) {
      console.error('Favorites error:', error.code ?? error.name)
      return send(500, { error: 'Не удалось сохранить или загрузить избранное' })
    }
  }
}
