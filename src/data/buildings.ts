import type { Feature, Point } from 'geojson'

export type Signal = 'alta' | 'media' | 'baja' | 'sin revisar'

export interface Building {
  departamento: string
  /** Square meters. */
  area: number
  /** Meters to the nearest building. */
  vecino: number
  /** How well it stands out from empty land in this year's images. */
  senal: Signal
  enSelva: boolean
  /** Last pass in which the place was free of clouds. */
  revisado: string | null
  /** Last pass in which it was clearly visible. */
  visto: string | null
}

export type Row = [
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

export interface Department {
  name: string
  count: number
  bounds: [west: number, south: number, east: number, north: number]
}

export interface BuildingsResponse {
  summary: { actualizado: string }
  total: number
  /** Side of each area that can be requested in full. */
  areaDegrees: number
  departments: Department[]
  rows: Row[]
}

export type BuildingFeature = Feature<Point, Building>

export interface BuildingData {
  updatedAt: string
  total: number
  areaDegrees: number
  departments: Department[]
  /** Names in the order used by the rows. */
  names: string[]
  /** Sample of the whole country, for the far view. */
  sample: BuildingFeature[]
}

const FOREST_PERCENT = 70

/** The probability that empty land looks the same. Lower is better. */
export function signalOf(chance: number | null): Signal {
  if (chance === null) return 'sin revisar'
  return chance <= 0.02 ? 'alta' : chance <= 0.15 ? 'media' : 'baja'
}

export function readRows(rows: Row[], names: string[]): BuildingFeature[] {
  return rows.map(([lon, lat, department, area, vecino, forest, chance, revisado, visto]) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [lon, lat] },
    properties: {
      departamento: names[department]!,
      area,
      vecino,
      senal: signalOf(chance),
      enSelva: forest !== null && forest >= FOREST_PERCENT,
      revisado,
      visto,
    },
  }))
}

export function readBuildings({ summary, total, areaDegrees, departments, rows }: BuildingsResponse): BuildingData {
  const names = departments.map((d) => d.name)
  return {
    updatedAt: summary.actualizado,
    total,
    areaDegrees,
    departments: [...departments].sort((a, b) => a.name.localeCompare(b.name, 'es')),
    names,
    sample: readRows(rows, names),
  }
}

/** Areas that touch the view and have Colombian buildings nearby. */
export function areasInView(
  view: { west: number; south: number; east: number; north: number },
  { areaDegrees, departments }: Pick<BuildingData, 'areaDegrees' | 'departments'>,
): string[] {
  const keys: string[] = []
  const index = (degrees: number) => Math.floor(degrees / areaDegrees)
  for (let x = index(view.west); x <= index(view.east); x++) {
    for (let y = index(view.south); y <= index(view.north); y++) {
      const [west, south] = [x * areaDegrees, y * areaDegrees]
      const useful = departments.some(
        ({ bounds: [w, s, e, n] }) => west <= e && west + areaDegrees >= w && south <= n && south + areaDegrees >= s,
      )
      if (useful) keys.push(`${x}/${y}`)
    }
  }
  return keys
}
