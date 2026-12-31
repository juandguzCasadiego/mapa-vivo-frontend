import type { FeatureCollection } from 'geojson'
import type { ExpressionSpecification, StyleSpecification } from 'maplibre-gl'
import { sentinelTiles } from '../data/api'

export const SELECTION = '#d81b7a'
export const SENTINEL_MIN_ZOOM = 12
/** From here on a 10 m square takes more than one pixel and the archive photo looks better. */
export const DETAIL_ZOOM = 14
/** today: daily NASA photo. recent: last 10 m pass. archive: the sharpest, from any year. */
export type Imagery = 'today' | 'recent' | 'archive'
/** Any closer, roofs would show over the municipality color, and the data is not about them. */
export const COCA_MAX_ZOOM = 10
export const AIRCRAFT_MIN_ZOOM = 5
// Without blankTile, Esri sends a gray square where it has no detail and covers the previous level.
const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services'
export interface Archive {
  tiles: string
  /** Layer that says when each photo was taken. */
  metadata: string
}

/**
 * Versions of the archive photo, current one first. In many rural areas the 2023
 * version uses a sharper shot than the one that replaced it.
 */
export const ARCHIVES: [Archive, ...Archive[]] = [
  {
    tiles: `${ESRI}/World_Imagery/MapServer/tile/{z}/{y}/{x}?blankTile=false`,
    metadata: `${ESRI}/World_Imagery/MapServer/0`,
  },
  {
    tiles:
      'https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/47963/{z}/{y}/{x}',
    metadata: 'https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2023_r06/MapServer/5',
  },
]

export function fillTile(template: string, z: number, x: number, y: number): string {
  return template.replace('{z}', `${z}`).replace('{y}', `${y}`).replace('{x}', `${x}`)
}

/** Photo of the whole world in one day, from the NOAA-20 satellite. Each pixel is about 250 m. */
export function dailyTiles(date: string): string {
  return `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_NOAA20_CorrectedReflectance_TrueColor/default/${date}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`
}

/** Farther out the whole globe shows and the archive photo is enough. */
export const CLEAN_MIN_ZOOM = 5

/**
 * Size at which each tile is drawn. MapLibre rounds the detail level and ignores
 * the screen density. With smaller tiles it requests a finer level and the photo
 * is not stretched.
 */
export function sharpTileSize(pixelRatio: number): number {
  return pixelRatio >= 1.5 ? 128 : 181
}
/** Hectares from which each color applies. */
export const COCA_CLASSES = [
  { from: 0, color: '#f7c6d9' },
  { from: 100, color: '#ee8fb4' },
  { from: 1000, color: '#d94f8a' },
  { from: 5000, color: '#a81c60' },
  { from: 10000, color: '#6b0a3a' },
] as const

export const EMPTY: FeatureCollection = { type: 'FeatureCollection', features: [] }

export const baseStyle = (dailyDate: string): StyleSpecification => ({
  version: 8,
  projection: { type: 'globe' },
  // A thin blue haze around the globe, gone once the map is close.
  sky: { 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 7, 0] },
  sources: {
    archive: {
      type: 'raster',
      tiles: [ARCHIVES[0].tiles],
      tileSize: sharpTileSize(window.devicePixelRatio),
      // Some cities reach 20. Where there is none, the previous level stays.
      maxzoom: 20,
      attribution: 'Archive imagery: Esri, Maxar, Earthstar Geographics',
    },
    daily: {
      type: 'raster',
      tiles: [dailyTiles(dailyDate)],
      tileSize: sharpTileSize(window.devicePixelRatio),
      maxzoom: 9,
      attribution: 'Daily photo: NASA GIBS, NOAA-20 VIIRS',
    },
    clean: {
      type: 'raster',
      tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2025_3857/default/g/{z}/{y}/{x}.jpg'],
      tileSize: sharpTileSize(window.devicePixelRatio),
      maxzoom: 14,
      attribution:
        '<a href="https://cloudless.eox.at" target="_blank" rel="noopener">EOxCloudless</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2025)',
    },
    sentinel: {
      type: 'raster',
      tiles: [sentinelTiles()],
      // They come at 512 pixels. At level 14 they already exceed the 10 m of the satellite.
      tileSize: 512,
      minzoom: 11,
      maxzoom: 14,
      attribution: 'Contains modified Copernicus Sentinel data',
    },
    places: {
      type: 'raster',
      tiles: [`${ESRI}/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`],
      tileSize: 256,
      maxzoom: 19,
    },
    grid: { type: 'geojson', data: EMPTY },
    settlements: {
      type: 'geojson',
      data: EMPTY,
    },
    groups: { type: 'geojson', data: EMPTY },
    coca: { type: 'geojson', data: EMPTY, attribution: 'Coca: SIMCI, Ministry of Justice and Ministry of Defense of Colombia (CC BY-SA 4.0). Associations: INVIAS, DNP, UPRA and Ministry of Education (CC BY-SA 4.0). Boundaries from geoBoundaries' },
    buildings: {
      type: 'geojson',
      data: EMPTY,
      attribution: 'Buildings: Google Open Buildings (CC BY 4.0) and Microsoft, boundaries from OpenStreetMap, tree cover from ESA WorldCover, own models with Copernicus Sentinel-2',
    },
    cell: { type: 'geojson', data: EMPTY },
    aircraft: { type: 'geojson', data: EMPTY, attribution: 'Aircraft: <a href="https://adsb.fi" target="_blank" rel="noopener">adsb.fi</a>' },
  },
  layers: [
    { id: 'background', type: 'background', paint: { 'background-color': '#24536a' } },
    { id: 'archive', type: 'raster', source: 'archive' },
    { id: 'clean', type: 'raster', source: 'clean', minzoom: CLEAN_MIN_ZOOM, layout: { visibility: 'none' } },
    { id: 'daily', type: 'raster', source: 'daily' },
    {
      id: 'sentinel',
      type: 'raster',
      source: 'sentinel',
      minzoom: SENTINEL_MIN_ZOOM,
      paint: { 'raster-resampling': 'linear', 'raster-fade-duration': 200 },
    },
    {
      id: 'coca',
      type: 'fill',
      source: 'coca',
      maxzoom: COCA_MAX_ZOOM,
      paint: {
        // A single color, darker where there is more coca. Gray: only destroyed labs.
        'fill-color': [
          'case',
          ['==', ['get', 'hectareas'], 0],
          '#c9c9c9',
          ['step', ['get', 'hectareas'], COCA_CLASSES[0].color, ...COCA_CLASSES.slice(1).flatMap(({ from, color }) => [from, color])] as unknown as ExpressionSpecification,
        ],
        'fill-opacity': 0.7,
        'fill-outline-color': '#ffffff',
      },
    },
    { id: 'places', type: 'raster', source: 'places' },
    {
      id: 'grid',
      type: 'line',
      source: 'grid',
      paint: { 'line-color': '#ffffff', 'line-opacity': 0.45, 'line-width': 0.8 },
    },
    { id: 'cell-fill', type: 'fill', source: 'cell', paint: { 'fill-color': SELECTION, 'fill-opacity': 0.12 } },
    { id: 'cell-halo', type: 'line', source: 'cell', paint: { 'line-color': '#ffffff', 'line-width': 5 } },
    { id: 'cell-line', type: 'line', source: 'cell', paint: { 'line-color': SELECTION, 'line-width': 2.5 } },
    {
      id: 'settlements',
      type: 'circle',
      source: 'settlements',
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 3, 3, 9, 6, 14, 14],
        'circle-color': '#ff7a00',
        'circle-opacity': 0.75,
        'circle-stroke-color': '#ffffff',
        'circle-stroke-width': 1.8,
      },
    },
    {
      id: 'groups',
      type: 'circle',
      source: 'groups',
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 3.5, 14, 10, 18, 60],
        'circle-color': '#ffd23f',
        'circle-opacity': ['interpolate', ['linear'], ['zoom'], 13, 0.9, 15, 0],
        'circle-stroke-color': '#ffd23f',
        'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 9, 0, 14, 2],
      },
    },
    {
      id: 'buildings',
      type: 'circle',
      source: 'buildings',
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 4, 1.5, 9, 3, 14, 8, 18, 26],
        'circle-color': ['match', ['get', 'senal'], 'alta', '#00e5ff', 'media', '#9fe9f2', '#e3eef0'],
        // Up close only the ring remains, so the building is not covered.
        'circle-opacity': ['interpolate', ['linear'], ['zoom'], 13, 0.9, 15, 0],
        'circle-stroke-color': ['match', ['get', 'senal'], 'alta', '#00e5ff', 'media', '#9fe9f2', '#e3eef0'],
        'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 9, 0, 14, 2],
      },
    },
    {
      id: 'aircraft',
      type: 'symbol',
      source: 'aircraft',
      minzoom: AIRCRAFT_MIN_ZOOM,
      layout: {
        'icon-image': 'plane',
        'icon-size': ['interpolate', ['linear'], ['zoom'], 5, 0.45, 10, 0.8],
        'icon-rotate': ['get', 'heading'],
        'icon-rotation-alignment': 'map',
        'icon-allow-overlap': true,
        'text-field': ['step', ['zoom'], '', 8, ['get', 'label']],
        'text-font': ['Overpass Variable'],
        'text-size': 12,
        'text-offset': [0, 1.3],
        'text-anchor': 'top',
        'text-optional': true,
      },
      paint: { 'text-color': '#ffffff', 'text-halo-color': '#16384a', 'text-halo-width': 1.4 },
    },
  ],
})

/** Silhouette pointing north, drawn at double size for dense screens. */
export function planeIcon(): ImageData {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const context = canvas.getContext('2d')!
  context.scale(size / 24, size / 24)
  const shape = new Path2D(
    'M12 1.5c-.9 0-1.5 1.4-1.5 3v4.7L2.5 14v2l8-2.4v4.6L8 20v1.6l4-1.1 4 1.1V20l-2.5-1.8v-4.6l8 2.4v-2l-8-4.8V4.5c0-1.6-.6-3-1.5-3z',
  )
  context.lineJoin = 'round'
  context.lineWidth = 2
  context.strokeStyle = '#16384a'
  context.stroke(shape)
  context.fillStyle = '#ffe45c'
  context.fill(shape)
  return context.getImageData(0, 0, size, size)
}
