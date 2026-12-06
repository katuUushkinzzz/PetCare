import { useEffect, useState } from 'react'
import { parseProductId, productById } from './productById'

export default function useApiProducts(scope) {
  const [products, setProducts] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const url = scope === 'catalog' ? '/api/products?scope=catalog' : '/api/products'
        const response = await fetch(url, { signal: controller.signal })
        if (!response.ok) return

        const items = await response.json()
        if (!Array.isArray(items) || items.some(item => !Array.isArray(item.petTypes))) return

        setProducts(new Map(items.map(item => {
          const id = parseProductId(item.sku)
          const existing = productById.get(id)
          const amount = item.priceKopecks / 100
          const tags = [item.category, item.brand, item.country]
          const createdAt = Date.parse(item.createdAt)
          if (createdAt >= Date.now() - 30 * 24 * 60 * 60 * 1000) tags.push('Новинки')
          if (item.hasDiscount) tags.push('Товары со скидкой')
          if (item.isMarkdown) tags.push('Уцененные товары')
          if (item.inStock ?? existing?.tags?.includes('Товары в наличии')) tags.push('Товары в наличии')

          return [id, {
            id,
            article: item.article,
            name: item.name,
            image: item.imageUrl,
            amount,
            price: amount.toLocaleString('ru-RU'),
            petTypes: item.petTypes,
            category: item.category,
            brand: item.brand,
            country: item.country,
            tags: tags.filter(Boolean),
            createdAt,
            purchases: existing?.purchases ?? 0,
            rating: existing?.rating ?? 0,
          }]
        })))
      } catch {
        // Pages can still use the bundled catalog when the API is unavailable.
      }
    }

    load()
    return () => controller.abort()
  }, [scope])

  return products
}
