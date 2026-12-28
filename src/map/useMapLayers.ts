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
          tileSize: 256,
          maxzoom: cloud.maxZoom,
          bounds: cloud.bounds,
          attribution: 'Nubes: NASA GIBS, NOAA, JMA',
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
