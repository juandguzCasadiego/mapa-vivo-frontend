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
    throw new Error('Cannot reach the server. Check that the backend is running.', { cause: error })
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null
    throw new Error(body?.message ?? `The server answered with code ${response.status}`)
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

/** Only settlements with known buildings nearby. */
export async function fetchSettlements(signal: AbortSignal): Promise<Detections<Settlement>> {
  const { settlements } = await get<{ settlements: Detections<Settlement> }>('/api/settlements', signal)
  return { ...settlements, features: settlements.features.filter((f) => !f.properties.nuevo) }
}

export async function fetchBuildings(signal: AbortSignal): Promise<BuildingData> {
  // The number changes with the format, to avoid an old answer cached in the browser.
  return readBuildings(await get<BuildingsResponse>('/api/buildings?formato=4', signal))
}

/** Every building of an area, for example -143/9. */
export async function fetchBuildingArea(key: string): Promise<Row[]> {
  return (await get<{ rows: Row[] }>(`/api/buildings/${key}`)).rows
}

export function fetchCoca(signal: AbortSignal): Promise<CocaData> {
  return get<CocaData>('/api/coca?formato=3', signal)
}

export function fetchGroupIndex(signal: AbortSignal): Promise<GroupIndex> {
  return get<GroupIndex>('/api/groups', signal)
}

/** The small groups of an area. */
export async function fetchGroupArea(key: string): Promise<GroupRow[]> {
  return (await get<{ rows: GroupRow[] }>(`/api/groups/${key}`)).rows
}

/** MapLibre requests tiles from a worker, which needs the full address. */
export function sentinelTiles(): string {
  return `${API_URL || window.location.origin}/api/sentinel/{z}/{x}/{y}`
}

export function aircraftSocketUrl(): string {
  return `${(API_URL || window.location.origin).replace(/^http/, 'ws')}/api/aircraft`
}
