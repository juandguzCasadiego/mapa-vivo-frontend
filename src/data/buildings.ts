import type { FeatureCollection, Point } from 'geojson'

export type Signal = 'alta' | 'media' | 'baja' | 'sin revisar'

export interface Building {
  departamento: string
  /** Metros cuadrados. */
  area: number
  /** Metros hasta el edificio más cercano. */
  vecino: number
  /** Qué tanto se distingue de un terreno vacío en las imágenes de este año. */
  senal: Signal
  enSelva: boolean
  /** Última pasada en que se pudo ver el lugar sin nubes. */
  revisado: string | null
  /** Última pasada en que se notó con claridad. */
  visto: string | null
}

type Row = [
  lon: number,
  lat: number,
  department: number,
  area: number,
  neighbor: number,
  forest: number | null,
  chance: number | null,
  checked: string | null,
  seen: string | null,
]

export interface BuildingsResponse {
  summary: { actualizado: string }
  departments: string[]
  rows: Row[]
}

export interface Department {
  name: string
  count: number
  bounds: [west: number, south: number, east: number, north: number]
}

export interface BuildingData {
  updatedAt: string
  departments: Department[]
  collection: FeatureCollection<Point, Building>
}

const FOREST_PERCENT = 70

/** La probabilidad de que un terreno vacío se vea igual. Menos es mejor. */
export function signalOf(chance: number | null): Signal {
  if (chance === null) return 'sin revisar'
  return chance <= 0.02 ? 'alta' : chance <= 0.15 ? 'media' : 'baja'
}

export function readBuildings({ summary, departments, rows }: BuildingsResponse): BuildingData {
  const found = new Map<number, Department>()
  const features = rows.map(([lon, lat, department, area, vecino, forest, chance, revisado, visto]) => {
    const known = found.get(department)
    if (known) {
      const [west, south, east, north] = known.bounds
      known.count++
      known.bounds = [Math.min(west, lon), Math.min(south, lat), Math.max(east, lon), Math.max(north, lat)]
    } else {
      found.set(department, { name: departments[department]!, count: 1, bounds: [lon, lat, lon, lat] })
    }
    const properties: Building = {
      departamento: departments[department]!,
      area,
      vecino,
      senal: signalOf(chance),
      enSelva: forest !== null && forest >= FOREST_PERCENT,
      revisado,
      visto,
    }
    return { type: 'Feature' as const, geometry: { type: 'Point' as const, coordinates: [lon, lat] }, properties }
  })
  return {
    updatedAt: summary.actualizado,
    departments: [...found.values()].sort((a, b) => a.name.localeCompare(b.name, 'es')),
    collection: { type: 'FeatureCollection', features },
  }
}
