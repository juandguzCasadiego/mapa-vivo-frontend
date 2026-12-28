import type { FeatureCollection } from 'geojson'
import type { StyleSpecification } from 'maplibre-gl'
import { sentinelTiles } from '../data/api'

export const SELECTION = '#d81b7a'
export const SENTINEL_MIN_ZOOM = 12
export const AIRCRAFT_MIN_ZOOM = 5
// Sin blankTile, Esri manda un cuadro gris donde no tiene detalle y tapa el nivel anterior.
const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services'
export const EMPTY: FeatureCollection = { type: 'FeatureCollection', features: [] }

export const baseStyle = (): StyleSpecification => ({
  version: 8,
  projection: { type: 'globe' },
  sources: {
    archive: {
      type: 'raster',
      tiles: [`${ESRI}/World_Imagery/MapServer/tile/{z}/{y}/{x}?blankTile=false`],
      tileSize: 256,
      maxzoom: 19,
      attribution: 'Imágenes de archivo: Esri, Maxar, Earthstar Geographics',
    },
    places: {
      type: 'raster',
      tiles: [`${ESRI}/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`],
      tileSize: 256,
      maxzoom: 19,
    },
  },
  layers: [
    { id: 'background', type: 'background', paint: { 'background-color': '#24536a' } },
    { id: 'archive', type: 'raster', source: 'archive' },
    { id: 'places', type: 'raster', source: 'places' },
  ],
})
