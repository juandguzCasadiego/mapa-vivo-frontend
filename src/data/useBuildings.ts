import { useEffect, useMemo, useRef, useState } from 'react'
import { fetchBuildingArea, fetchBuildings } from './api'
import { areasInView, readRows, type BuildingData, type BuildingFeature } from './buildings'
import { useDetections, type Detections } from './useDetections'
import type { Building } from './buildings'

/** Desde aquí se cargan todos los edificios de la vista y no solo la muestra. */
export const ALL_BUILDINGS_ZOOM = 10

interface View {
  west: number
  south: number
  east: number
  north: number
  zoom: number
}

export function useBuildings(
  view: View | null,
  enabled: boolean,
): { data: BuildingData | null; collection: Detections<Building> | null; complete: boolean; error: string | null } {
  const { data, error } = useDetections(fetchBuildings, enabled)
  const requested = useRef(new Set<string>())
  const [loaded, setLoaded] = useState<ReadonlyMap<string, BuildingFeature[]>>(new Map())
  const close = !!view && view.zoom >= ALL_BUILDINGS_ZOOM
  const wanted = data && view && close ? areasInView(view, data).join(' ') : ''

  useEffect(() => {
    if (!enabled || !data || !wanted) return
    for (const key of wanted.split(' ')) {
      if (requested.current.has(key)) continue
      requested.current.add(key)
      fetchBuildingArea(key)
        .then((rows) => setLoaded((before) => new Map(before).set(key, readRows(rows, data.names))))
        // Si una zona falla, queda la muestra y se vuelve a pedir al mover el mapa.
        .catch(() => requested.current.delete(key))
    }
  }, [enabled, data, wanted])

  return useMemo(() => {
    if (!data) return { data, collection: null, complete: false, error }
    const areas = wanted ? wanted.split(' ') : []
    const complete = close && areas.every((key) => loaded.has(key))
    const features = complete ? areas.flatMap((key) => loaded.get(key)!) : data.sample
    return { data, collection: { type: 'FeatureCollection', features }, complete, error }
  }, [data, error, wanted, close, loaded])
}
