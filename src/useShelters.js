import { useEffect, useState } from 'react'
import { needs, shelters } from './shelterNeeds'

export default function useShelters(refreshKey = null) {
  const [data, setData] = useState({ needs, shelters })

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch('/api/shelters', { signal: controller.signal })
        if (!response.ok) return
        const result = await response.json()
        if (Array.isArray(result.shelters) && Array.isArray(result.needs) && !controller.signal.aborted) {
          setData(result)
        }
      } catch {
        // Keep the existing shelter page available in the offline prototype.
      }
    }
    load()
    return () => controller.abort()
  }, [refreshKey])

  return data
}
