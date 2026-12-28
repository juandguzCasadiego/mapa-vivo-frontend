import type { MultiLineString, Position } from 'geojson'

export const API_URL: string = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

export type CellSize = 10 | 100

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
