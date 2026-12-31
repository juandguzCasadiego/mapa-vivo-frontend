import type { FeatureCollection, Point } from 'geojson'
import { useEffect, useState } from 'react'

export interface Settlement {
  zona: string
  /** Estimated probability, from 0 to 1. */
  confianza: number
  /** How many of the four models agree. */
  modelos: number
  edificios: number
  /** No known buildings nearby. Almost always a false alarm. */
  nuevo: boolean
  imagen: string
}

export type Detections<T> = FeatureCollection<Point, T>

/** Downloads the list only once, the first time the layer is turned on. */
export function useDetections<D>(
  load: (signal: AbortSignal) => Promise<D>,
  enabled: boolean,
): { data: D | null; error: string | null } {
  const [data, setData] = useState<D | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled || data) return
    const controller = new AbortController()
    load(controller.signal)
      .then((found) => {
        setData(found)
        setError(null)
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError((reason as Error).message)
      })
    return () => controller.abort()
  }, [load, enabled, data])

  return { data, error }
}
