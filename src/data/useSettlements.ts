import type { FeatureCollection, Point } from 'geojson'
import { useEffect, useState } from 'react'
import { fetchSettlements } from './api'

export interface Settlement {
  id: string
  zona: string
  /** Probabilidad estimada, de 0 a 1. */
  confianza: number
  /** Cuántos de los cuatro modelos coinciden. */
  modelos: number
  edificios: number
  /** No hay edificios conocidos cerca: puede ser reciente o una falsa alarma. */
  nuevo: boolean
  hectareas: number
  imagen: string
}

export type SettlementCollection = FeatureCollection<Point, Settlement>

export type SettlementFeature = SettlementCollection['features'][number]

/** Separa los focos con edificios conocidos de las simples sospechas. */
export function splitSettlements(data: SettlementCollection | null): [known: SettlementFeature[], doubts: SettlementFeature[]] {
  const all = data?.features ?? []
  return [all.filter((f) => !f.properties.nuevo), all.filter((f) => f.properties.nuevo)]
}

export function useSettlements(enabled: boolean): { data: SettlementCollection | null; error: string | null } {
  const [data, setData] = useState<SettlementCollection | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled || data) return
    const controller = new AbortController()
    fetchSettlements(controller.signal)
      .then((found) => {
        setData(found)
        setError(null)
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError((reason as Error).message)
      })
    return () => controller.abort()
  }, [enabled, data])

  return { data, error }
}
