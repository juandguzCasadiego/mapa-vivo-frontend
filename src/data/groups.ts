import type { Feature, Point } from 'geojson'

export interface Group {
  departamento: string
  techos: number
  /** Square meters in total. */
  area: number | null
  /** Photo date, if the group does not come from Google or Microsoft data. */
  foto: string | null
}

export type GroupRow = [lon: number, lat: number, department: number, roofs: number, area: number | null, photo?: string]

export interface GroupIndex {
  total: number
  areaDegrees: number
  departamentos: string[]
  /** Areas with at least one group, for example -143/9. */
  zonas: string[]
}

export function readGroups(rows: GroupRow[], names: string[]): Feature<Point, Group>[] {
  return rows.map(([lon, lat, department, techos, area, foto = null]) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [lon, lat] },
    properties: { departamento: names[department]!, techos, area, foto },
  }))
}

export function groupAreasInView(
  view: { west: number; south: number; east: number; north: number },
  { areaDegrees, zonas }: Pick<GroupIndex, 'areaDegrees' | 'zonas'>,
): string[] {
  return zonas.filter((key) => {
    const [west, south] = key.split('/').map((n) => Number(n) * areaDegrees) as [number, number]
    return west <= view.east && west + areaDegrees >= view.west && south <= view.north && south + areaDegrees >= view.south
  })
}
