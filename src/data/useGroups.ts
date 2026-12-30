import { useCallback, useMemo } from 'react'
import type { Viewport } from '../map/useViewport'
import { fetchGroupArea, fetchGroupIndex } from './api'
import { groupAreasInView, readGroups, type Group } from './groups'
import { useAreas } from './useAreas'
import { ALL_BUILDINGS_ZOOM } from './useBuildings'
import { useDetections, type Detections } from './useDetections'

/** Los grupos son demasiados para verlos de lejos, así que solo se cargan los de la vista. */
export function useGroups(
  view: Viewport | null,
  enabled: boolean,
): { total: number | null; collection: Detections<Group> | null; complete: boolean; error: string | null } {
  const { data, error } = useDetections(fetchGroupIndex, enabled)
  const close = !!view && view.zoom >= ALL_BUILDINGS_ZOOM
  const wanted = enabled && data && close ? groupAreasInView(view, data).join(' ') : ''
  const names = data?.departamentos
  const load = useCallback(async (key: string) => readGroups(await fetchGroupArea(key), names ?? []), [names])
  const areas = useAreas(wanted, load)

  return useMemo(
    () => ({
      total: data?.total ?? null,
      collection: data && close ? { type: 'FeatureCollection', features: areas.features } : null,
      complete: areas.complete,
      error,
    }),
    [data, error, close, areas],
  )
}
