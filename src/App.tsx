import type { Map as MapLibreMap, MapMouseEvent } from 'maplibre-gl'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CellSize } from './data/api'
import { useAircraft, type AircraftView } from './data/useAircraft'
import { useCell, type Selection } from './data/useCell'
import { useClouds } from './data/useClouds'
import { ago } from './lib/format'
import { covering, distanceNm } from './lib/geo'
import { AIRCRAFT_MIN_ZOOM, SENTINEL_MIN_ZOOM } from './map/style'
import { useMap } from './map/useMap'
import { useAircraftLayer, useCellOutline, useCloudLayers, useGrid, useImagery } from './map/useMapLayers'
import { useViewport, type Viewport } from './map/useViewport'
import { CellPanel } from './ui/CellPanel'
import { Collar } from './ui/Collar'
import { Legend } from './ui/Legend'

const CELL_ZOOM: Record<CellSize, number> = { 100: 16.5, 10: 18.5 }
const MAX_RADIUS_NM = 250

function useNow(intervalMs: number): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])
  return now
}

const isNarrow = () => window.matchMedia('(max-width: 720px)').matches

/** Centra la celda. En pantallas angostas la sube para que el panel no la tape. */
function frame(map: MapLibreMap, lon: number, lat: number, zoom: number): void {
  const lift = isNarrow() ? map.getContainer().clientHeight * 0.3 : 0
  map.flyTo({ center: [lon, lat], zoom, speed: 1.6, offset: [0, -lift] })
}

function aircraftView(view: Viewport | null, enabled: boolean): AircraftView | null {
  if (!enabled || !view || view.zoom < AIRCRAFT_MIN_ZOOM) return null
  const radius = distanceNm(view.center, [view.east, view.north])
  const lon = ((((view.center[0] + 180) % 360) + 360) % 360) - 180
  return { lon, lat: view.center[1], radiusNm: Math.min(MAX_RADIUS_NM, Math.max(1, radius)) }
}
