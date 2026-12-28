import { useEffect, useState } from 'react'
import { fetchClouds, type CloudLayer } from './api'

const REFRESH_MS = 2 * 60_000

export function useClouds(enabled: boolean): { layers: CloudLayer[]; error: string | null } {
  const [layers, setLayers] = useState<CloudLayer[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    const load = async () => {
      try {
        setLayers(await fetchClouds(controller.signal))
        setError(null)
      } catch (reason) {
        if (!controller.signal.aborted) setError((reason as Error).message)
      }
    }
    void load()
    const timer = setInterval(() => void load(), REFRESH_MS)
    return () => {
      controller.abort()
      clearInterval(timer)
    }
  }, [enabled])

  return { layers, error }
}
