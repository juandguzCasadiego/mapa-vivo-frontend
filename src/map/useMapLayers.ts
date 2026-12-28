import type { GeoJSONSource, Map as MapLibreMap, RasterTileSource } from 'maplibre-gl'
import { useEffect } from 'react'
import { fetchGrid, type Cell, type CellSize, type CloudLayer } from '../data/api'
import type { AircraftState } from '../data/useAircraft'
import { aircraftCollection } from '../lib/geo'
import { EMPTY } from './style'

const GRID_MIN_ZOOM: Record<CellSize, number> = { 100: 14, 10: 17.5 }

export function useImagery(map: MapLibreMap | null, recent: boolean): void {
  useEffect(() => {
    map?.setLayoutProperty('sentinel', 'visibility', recent ? 'visible' : 'none')
  }, [map, recent])
}
