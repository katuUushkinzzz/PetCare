import { useEffect, useState } from 'react'
import { needs, shelters } from './shelterNeeds'

const needImages = new Map(needs.map(({ id, image }) => [id, image]))

export default function useShelters(refreshKey = null) {
  const [data, setData] = useState({ needs, shelters, loading: true })

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch('/api/shelters', { signal: controller.signal })
        if (!response.ok) return
        const result = await response.json()
        if (Array.isArray(result.shelters) && Array.isArray(result.needs) && !controller.signal.aborted) {
          setData({
            ...result,
            needs: result.needs.map(need => {
              const image = needImages.get(need.id)
              const usesOriginalPhoto = /^\/api\/product-images\/product-[46]\.jpg$/.test(need.image)
              return image && (!need.image || usesOriginalPhoto) ? { ...need, image } : need
            }),
          })
        }
      } catch {
        // Keep the existing shelter page available in the offline prototype.
      } finally {
        if (!controller.signal.aborted) setData(current => ({ ...current, loading: false }))
      }
    }
    load()
    return () => controller.abort()
  }, [refreshKey])

  return data
}
