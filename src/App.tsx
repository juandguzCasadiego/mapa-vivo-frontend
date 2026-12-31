import type { Map as MapLibreMap, MapMouseEvent } from 'maplibre-gl'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { fetchCoca, fetchSettlements, type CellSize } from './data/api'
import { dropStale, useAircraft, type AircraftView } from './data/useAircraft'
import { useArchivePhoto, type ArchivePhoto } from './data/useArchivePhoto'
import { useCell, type Selection } from './data/useCell'
import { ALL_BUILDINGS_ZOOM, useBuildings } from './data/useBuildings'
import { useGroups } from './data/useGroups'
import { useDetections, type Detections } from './data/useDetections'
import { useClouds } from './data/useClouds'
import { ago, aircraftSummary, buildingLines, groupLines, settlementLines, shortDate } from './lib/format'
import { latestDailyDate } from './lib/daily'
import { covering, distanceNm, inView } from './lib/geo'
import { AIRCRAFT_MIN_ZOOM, CLEAN_MIN_ZOOM, COCA_MAX_ZOOM, DETAIL_ZOOM, SENTINEL_MIN_ZOOM, type Imagery } from './map/style'
import { useCocaLayer } from './map/useCocaLayer'
import { useMap } from './map/useMap'
import { useAircraftLayer, useCellOutline, useCloudLayers, useGrid, useImagery } from './map/useMapLayers'
import { POINT_LAYERS, usePointLayer } from './map/usePointLayer'
import { useViewport, type Viewport } from './map/useViewport'
import { CellPanel } from './ui/CellPanel'
import { Collar } from './ui/Collar'
import { Legend } from './ui/Legend'

const CELL_ZOOM: Record<CellSize, number> = { 100: 16.5, 50: 17.3, 10: 18.5 }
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

function imageryText(imagery: Imagery, zoom: number, { cloudy, date }: ArchivePhoto, dailyDate: string): string {
  if (imagery !== 'archive') {
    if (imagery === 'recent' && zoom >= SENTINEL_MIN_ZOOM) return 'Pasada más despejada de los últimos 6 meses, 10 m'
    const daily = `NASA, ${shortDate(new Date(dailyDate))}, 250 m`
    return imagery === 'recent' ? `${daily}. Acércate para ver 10 m` : daily
  }
  if (cloudy) return 'Aquí la foto nítida tiene nubes. Mosaico de 2025, 10 m'
  if (zoom >= CLEAN_MIN_ZOOM && zoom < DETAIL_ZOOM) return 'Mosaico sin nubes de 2025, 10 m'
  if (zoom >= DETAIL_ZOOM && date) return `Foto del ${shortDate(date)}`
  return 'Foto de archivo, puede tener años'
}

function countInView(collection: Detections<object> | null, view: Parameters<typeof inView>[1]): number {
  const points = (collection?.features ?? []).map(({ geometry: { coordinates } }) => ({ lon: coordinates[0]!, lat: coordinates[1]! }))
  return inView(points, view).length
}

export function App() {
  const container = useRef<HTMLDivElement>(null)
  const { map, error: mapError } = useMap(container)
  const { live, settled } = useViewport(map)
  const now = useNow(30_000)

  const [imagery, setImagery] = useState<Imagery>('recent')
  const [cloudsOn, setCloudsOn] = useState(true)
  const [aircraftOn, setAircraftOn] = useState(true)
  const [buildingsOn, setBuildingsOn] = useState(true)
  const [groupsOn, setGroupsOn] = useState(true)
  const [settlementsOn, setSettlementsOn] = useState(false)
  const [cocaOn, setCocaOn] = useState(false)
  const [size, setSize] = useState<CellSize>(50)
  const [selection, setSelection] = useState<Selection | null>(null)

  const clouds = useClouds(cloudsOn)
  const buildings = useBuildings(settled, buildingsOn)
  const groups = useGroups(settled, groupsOn)
  const settlements = useDetections(fetchSettlements, settlementsOn)
  const coca = useDetections(fetchCoca, cocaOn)
  const feed = useAircraft(useMemo(() => aircraftView(settled, aircraftOn), [settled, aircraftOn]))
  const aircraft = useMemo(() => dropStale(feed, now), [feed, now])
  const cell = useCell(selection, size)

  const closeUp = imagery === 'archive' && !!settled && settled.zoom >= DETAIL_ZOOM
  const photo = useArchivePhoto(closeUp ? settled.center : null, settled?.zoom ?? 0)
  const dailyDate = latestDailyDate(settled?.center[0] ?? -60, now)
  useImagery(map, imagery, photo, dailyDate)
  // La foto diaria ya trae sus propias nubes.
  useCloudLayers(map, clouds.layers, cloudsOn && imagery !== 'today')
  useGrid(map, size)
  useCellOutline(map, cell.cell)
  // Mientras se ven los municipios se ocultan los techos: los taparían, y un dato no explica al otro.
  const cocaInView = cocaOn && (settled?.zoom ?? 0) < COCA_MAX_ZOOM
  useCocaLayer(map, cocaOn ? coca.data : null)
  usePointLayer(map, 'settlements', settlementsOn && !cocaInView ? settlements.data : null, settlementLines)
  usePointLayer(map, 'groups', groupsOn && !cocaInView ? groups.collection : null, groupLines)
  usePointLayer(map, 'buildings', buildingsOn && !cocaInView ? buildings.collection : null, buildingLines)
  useAircraftLayer(map, aircraft)

  const goTo = useCallback(
    (lon: number, lat: number, zoom: number) => {
      setSelection({ lon, lat })
      if (!map) return
      const far = map.getZoom() < zoom - 2.5
      if (far || isNarrow()) frame(map, lon, lat, far ? zoom : map.getZoom())
    },
    [map],
  )

  useEffect(() => {
    if (!map) return
    const onClick = (event: MapMouseEvent) => {
      // Un clic en un punto o en un municipio abre su ficha, no una celda.
      if (map.queryRenderedFeatures(event.point, { layers: [...POINT_LAYERS, 'coca'] }).length > 0) return
      const { lng, lat } = event.lngLat.wrap()
      goTo(lng, lat, CELL_ZOOM[size])
    }
    map.on('click', onClick)
    return () => void map.off('click', onClick)
  }, [map, goTo, size])

  const changeSize = (next: CellSize) => {
    setSize(next)
    if (map && selection) frame(map, selection.lon, selection.lat, CELL_ZOOM[next])
  }

  const zoom = settled?.zoom ?? 0
  const cloud = settled ? covering(clouds.layers, settled.center) : undefined
  const cloudStatus = !cloudsOn
    ? 'Apagadas'
    : imagery === 'today'
    ? 'Ya salen en la foto del día'
    : (clouds.error ?? (cloud ? `${cloud.name}, ${ago(cloud.capturedAt, now)}` : clouds.layers.length ? 'Sin satélite en esta zona' : 'Cargando'))
  const aircraftStatus = !aircraftOn
    ? 'Apagados'
    : zoom < AIRCRAFT_MIN_ZOOM
      ? 'Acerca el mapa para verlos'
      : aircraftSummary({ ...aircraft, visible: settled ? inView(aircraft.items, settled).length : 0 }, now)
  const buildingStatus = !buildingsOn
    ? 'Apagados'
    : !buildings.data
      ? (buildings.error ?? 'Cargando')
      : cocaInView
        ? 'Ocultos mientras ves la coca'
      : zoom < ALL_BUILDINGS_ZOOM
        ? `Acércate para ver los ${buildings.data.total.toLocaleString('es-CO')} de Colombia`
        : !buildings.complete || !settled
          ? 'Cargando esta zona'
          : `${countInView(buildings.collection, settled).toLocaleString('es-CO')} a la vista, revisión ${ago(buildings.data.updatedAt, now)}`
  const groupStatus = !groupsOn
    ? 'Apagados'
    : groups.total === null
      ? (groups.error ?? 'Cargando')
      : cocaInView
        ? 'Ocultos mientras ves la coca'
      : zoom < ALL_BUILDINGS_ZOOM
        ? `Acércate para ver los ${groups.total.toLocaleString('es-CO')}, de 2 a 20 techos`
        : !groups.complete || !settled
          ? 'Cargando esta zona'
          : `${countInView(groups.collection, settled).toLocaleString('es-CO')} a la vista, de 2 a 20 techos`
  const settlementStatus = !settlementsOn
    ? 'Apagados'
    : cocaInView
      ? 'Ocultos mientras ves la coca'
    : settlements.data
      ? `${settlements.data.features.length.toLocaleString('es-CO')} en 27 zonas`
      : (settlements.error ?? 'Cargando')
  const cocaStatus = !cocaOn
    ? 'Apagada'
    : !coca.data
      ? (coca.error ?? 'Cargando')
      : zoom >= COCA_MAX_ZOOM
        ? 'Aléjate para verla'
        : `${coca.data.summary.hectareas.toLocaleString('es-CO')} ha en ${coca.data.summary.municipios} municipios, ${coca.data.summary.ano}. Más oscuro, más coca`
  const imageryStatus = imageryText(imagery, zoom, photo, dailyDate)

  return (
    <div className="sheet">
      <Collar map={map} view={live} />
      <main className="stage">
        <div ref={container} className="map" />
        {mapError && <p className="map-error" role="alert">{mapError}</p>}
        {selection && (
          <CellPanel {...cell} size={size} now={now} onSize={changeSize} onClose={() => setSelection(null)} />
        )}
      </main>
      <Legend
        imagery={imagery}
        onImagery={setImagery}
        imageryStatus={imageryStatus}
        clouds={{ on: cloudsOn, status: cloudStatus, problem: cloudsOn && !!clouds.error, onChange: setCloudsOn }}
        aircraft={{
          on: aircraftOn,
          status: aircraftStatus,
          problem: aircraftOn && zoom >= AIRCRAFT_MIN_ZOOM && !!aircraft.error && !aircraft.receivedAt,
          onChange: setAircraftOn,
        }}
        buildings={{
          on: buildingsOn,
          status: buildingStatus,
          problem: buildingsOn && !!buildings.error,
          onChange: setBuildingsOn,
        }}
        groups={{
          on: groupsOn,
          status: groupStatus,
          problem: groupsOn && !!groups.error,
          onChange: setGroupsOn,
        }}
        settlements={{
          on: settlementsOn,
          status: settlementStatus,
          problem: settlementsOn && !!settlements.error,
          onChange: setSettlementsOn,
        }}
        coca={{ on: cocaOn, status: cocaStatus, problem: cocaOn && !!coca.error, onChange: setCocaOn }}
        departments={buildingsOn ? (buildings.data?.departments ?? []) : []}
        onDepartment={({ bounds: [west, south, east, north] }) =>
          map?.fitBounds([west, south, east, north], { padding: 40, maxZoom: 13, speed: 1.6 })
        }
        onGoTo={(lon, lat) => {
          setSelection({ lon, lat })
          if (map) frame(map, lon, lat, CELL_ZOOM[size])
        }}
      />
    </div>
  )
}
