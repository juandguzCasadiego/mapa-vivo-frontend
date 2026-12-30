import { useCallback, useMemo } from 'react'
import { fetchBuildingArea, fetchBuildings } from './api'
import { areasInView, readRows, type Building, type BuildingData } from './buildings'
import { useAreas } from './useAreas'
import { useDetections, type Detections } from './useDetections'
import type { Viewport } from '../map/useViewport'

/** Desde aquí se cargan todos los edificios de la vista y no solo la muestra. */
export const ALL_BUILDINGS_ZOOM = 10

export function useBuildings(
  view: Viewport | null,
  enabled: boolean,
): { data: BuildingData | null; collection: Detections<Building> | null; complete: boolean; error: string | null } {
  const { data, error } = useDetections(fetchBuildings, enabled)
  const close = !!view && view.zoom >= ALL_BUILDINGS_ZOOM
  const wanted = enabled && data && close ? areasInView(view, data).join(' ') : ''
  const names = data?.names
  const load = useCallback(async (key: string) => readRows(await fetchBuildingArea(key), names ?? []), [names])
  const areas = useAreas(wanted, load)

  return useMemo(() => {
    const complete = !!data && close && areas.complete
    const features = complete ? areas.features : data?.sample
    return { data, collection: features ? { type: 'FeatureCollection', features } : null, complete, error }
  }, [data, error, close, areas])
}
