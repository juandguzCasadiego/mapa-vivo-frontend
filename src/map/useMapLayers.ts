import type { GeoJSONSource, Map as MapLibreMap, RasterTileSource } from 'maplibre-gl'
import { useEffect } from 'react'
import { fetchGrid, type Cell, type CellSize, type CloudLayer } from '../data/api'
import type { AircraftState } from '../data/useAircraft'
import type { ArchivePhoto } from '../data/useArchivePhoto'
import { aircraftCollection } from '../lib/geo'
import { CLEAN_MIN_ZOOM, DETAIL_ZOOM, EMPTY, sharpTileSize, type Imagery } from './style'

const GRID_MIN_ZOOM: Record<CellSize, number> = { 100: 14, 50: 15, 10: 17.5 }

export function useImagery(map: MapLibreMap | null, imagery: Imagery, { archive, cloudy }: ArchivePhoto): void {
  useEffect(() => {
    const source = map?.getSource<RasterTileSource>('archive')
    if (source && source.tiles[0] !== archive.tiles) source.setTiles([archive.tiles])
  }, [map, archive])

  useEffect(() => {
    if (!map) return
    map.setLayoutProperty('sentinel', 'visibility', imagery === 'recent' ? 'visible' : 'none')
    map.setLayoutProperty('clean', 'visibility', imagery === 'archive' ? 'none' : 'visible')
    // De cerca manda la foto nítida, salvo que ahí esté tapada por nubes.
    const toDetail = imagery === 'auto' && !cloudy
    map.setLayerZoomRange('clean', CLEAN_MIN_ZOOM, toDetail ? DETAIL_ZOOM : 24)
  }, [map, imagery, cloudy])
}

export function useCloudLayers(map: MapLibreMap | null, layers: CloudLayer[], visible: boolean): void {
  useEffect(() => {
    if (!map) return
    for (const cloud of layers) {
      const id = `clouds-${cloud.id}`
      const source = map.getSource<RasterTileSource>(id)
      if (!source) {
        map.addSource(id, {
          type: 'raster',
          tiles: [cloud.tiles],
          tileSize: sharpTileSize(window.devicePixelRatio),
          maxzoom: cloud.maxZoom,
          bounds: cloud.bounds,
          attribution: cloud.attribution,
        })
        map.addLayer(
          {
            id,
            type: 'raster',
            source: id,
            maxzoom: 9,
            // Las nubes se desvanecen al acercarse para dejar ver el terreno.
            paint: { 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 6, 0.9, 9, 0] },
          },
          'places',
        )
      } else if (source.tiles[0] !== cloud.tiles) {
        source.setTiles([cloud.tiles])
      }
      map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none')
    }
  }, [map, layers, visible])
}

export function useCellOutline(map: MapLibreMap | null, cell: Cell | null): void {
  useEffect(() => {
    map?.getSource<GeoJSONSource>('cell')?.setData(
      cell
        ? { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [cell.polygon] } }
        : EMPTY,
    )
  }, [map, cell])
}

export function useGrid(map: MapLibreMap | null, size: CellSize): void {
  useEffect(() => {
    if (!map) return
    let controller = new AbortController()
    const source = () => map.getSource<GeoJSONSource>('grid')
    const refresh = async () => {
      controller.abort()
      controller = new AbortController()
      const { signal } = controller
      if (map.getZoom() < GRID_MIN_ZOOM[size]) {
        source()?.setData(EMPTY)
        return
      }
      const b = map.getBounds()
      try {
        const lines = await fetchGrid([b.getWest(), b.getSouth(), b.getEast(), b.getNorth()], size, signal)
        if (!signal.aborted) source()?.setData(lines)
      } catch {
        // La cuadrícula es una ayuda visual: si falla, el mapa sigue siendo útil.
        if (!signal.aborted) source()?.setData(EMPTY)
      }
    }
    void refresh()
    map.on('moveend', refresh)
    return () => {
      controller.abort()
      map.off('moveend', refresh)
    }
  }, [map, size])
}

export function useAircraftLayer(map: MapLibreMap | null, { items, receivedAt }: AircraftState): void {
  useEffect(() => {
    if (!map) return
    const draw = () =>
      map.getSource<GeoJSONSource>('aircraft')?.setData(aircraftCollection(items, receivedAt, Date.now()))
    draw()
    if (items.length === 0) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setInterval(draw, calm ? 2000 : 200)
    return () => clearInterval(timer)
  }, [map, items, receivedAt])
}
