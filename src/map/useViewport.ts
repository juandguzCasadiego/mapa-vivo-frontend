import type { Map as MapLibreMap } from 'maplibre-gl'
import { useEffect, useState } from 'react'

export interface Viewport {
  zoom: number
  center: [lon: number, lat: number]
  west: number
  south: number
  east: number
  north: number
}

function read(map: MapLibreMap): Viewport {
  const center = map.getCenter()
  const bounds = map.getBounds()
  return {
    zoom: map.getZoom(),
    center: [center.lng, center.lat],
    west: bounds.getWest(),
    south: bounds.getSouth(),
    east: bounds.getEast(),
    north: bounds.getNorth(),
  }
}

/** Vista actual. "live" cambia en cada cuadro y "settled" al terminar el movimiento. */
export function useViewport(map: MapLibreMap | null): { live: Viewport | null; settled: Viewport | null } {
  const [live, setLive] = useState<Viewport | null>(null)
  const [settled, setSettled] = useState<Viewport | null>(null)

  useEffect(() => {
    if (!map) return
    const onMove = () => setLive(read(map))
    const onEnd = () => setSettled(read(map))
    onMove()
    onEnd()
    map.on('move', onMove)
    map.on('resize', onMove)
    map.on('moveend', onEnd)
    return () => {
      map.off('move', onMove)
      map.off('resize', onMove)
      map.off('moveend', onEnd)
    }
  }, [map])

  return { live, settled }
}
