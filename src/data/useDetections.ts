import type { FeatureCollection, Point } from 'geojson'
import { useEffect, useState } from 'react'

export interface Settlement {
  zona: string
  /** Probabilidad estimada, de 0 a 1. */
  confianza: number
  /** Cuántos de los cuatro modelos coinciden. */
  modelos: number
  edificios: number
  /** Sin edificios conocidos cerca. Casi siempre es una falsa alarma. */
  nuevo: boolean
  imagen: string
}

export type Detections<T> = FeatureCollection<Point, T>

/** Descarga la lista una sola vez, la primera vez que se enciende la capa. */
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
