import type { MultiLineString, Position } from 'geojson'
import { readBuildings, type BuildingData, type BuildingsResponse, type Row } from './buildings'
import type { CocaData } from './coca'
import type { GroupIndex, GroupRow } from './groups'
import type { Detections, Settlement } from './useDetections'

export const API_URL: string = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

export type CellSize = 10 | 50 | 100

export interface Cell {
  id: string
  size: CellSize
  areaM2: number
  center: [lon: number, lat: number]
  polygon: Position[]
}

export interface Scene {
  id: string
  capturedAt: string
  cloudCover: number
  satellite: string
}

export interface CloudLayer {
  id: string
  name: string
  capturedAt: string
  tiles: string
  maxZoom: number
  bounds: [number, number, number, number]
  attribution: string
}

export interface Aircraft {
  id: string
  callsign: string | null
  type: string | null
  lon: number
  lat: number
  altitude: number | null
  speed: number | null
  heading: number | null
  age: number
}

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, { signal })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error('No hay conexión con el servidor. Revisa que el backend esté encendido.', { cause: error })
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null
    throw new Error(body?.message ?? `El servidor respondió con el código ${response.status}`)
  }
  return (await response.json()) as T
}

export function fetchCell(lon: number, lat: number, size: CellSize, signal: AbortSignal) {
  return get<{ cell: Cell; scene: Scene | null }>(`/api/cells?lon=${lon}&lat=${lat}&size=${size}`, signal)
}

export function fetchGrid(bounds: [number, number, number, number], size: CellSize, signal: AbortSignal) {
  const [west, south, east, north] = bounds
  return get<MultiLineString>(`/api/grid?west=${west}&south=${south}&east=${east}&north=${north}&size=${size}`, signal)
}

export async function fetchClouds(signal: AbortSignal): Promise<CloudLayer[]> {
  return (await get<{ layers: CloudLayer[] }>('/api/clouds', signal)).layers
}

/** Solo los caseríos con edificios conocidos cerca. */
export async function fetchSettlements(signal: AbortSignal): Promise<Detections<Settlement>> {
  const { settlements } = await get<{ settlements: Detections<Settlement> }>('/api/settlements', signal)
  return { ...settlements, features: settlements.features.filter((f) => !f.properties.nuevo) }
}

export async function fetchBuildings(signal: AbortSignal): Promise<BuildingData> {
  // El número cambia con el formato, para no leer una respuesta vieja guardada en el navegador.
  return readBuildings(await get<BuildingsResponse>('/api/buildings?formato=4', signal))
}

/** Todos los edificios de una zona, por ejemplo -143/9. */
export async function fetchBuildingArea(key: string): Promise<Row[]> {
  return (await get<{ rows: Row[] }>(`/api/buildings/${key}`)).rows
}

export function fetchCoca(signal: AbortSignal): Promise<CocaData> {
  return get<CocaData>('/api/coca?formato=2', signal)
}

export function fetchGroupIndex(signal: AbortSignal): Promise<GroupIndex> {
  return get<GroupIndex>('/api/groups', signal)
}

/** Los grupos pequeños de una zona. */
export async function fetchGroupArea(key: string): Promise<GroupRow[]> {
  return (await get<{ rows: GroupRow[] }>(`/api/groups/${key}`)).rows
}

/** MapLibre pide las teselas desde un worker, que necesita la dirección completa. */
export function sentinelTiles(): string {
  return `${API_URL || window.location.origin}/api/sentinel/{z}/{x}/{y}`
}

export function aircraftSocketUrl(): string {
  return `${(API_URL || window.location.origin).replace(/^http/, 'ws')}/api/aircraft`
}
