import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson'

/** Official data of a whole municipality. It does not describe any particular place. */
export interface Municipality {
  /** DANE code. */
  codigo: string
  municipio: string
  departamento: string
  hectareas: number
  /** Hectares of the previous year. */
  antes: number
  /** Labs and other infrastructure destroyed that year. */
  destruidos: number
}

export interface Trend {
  /** Hectares of each year, since 2001. */
  serie: number[]
  tendencia: 'sube' | 'baja' | 'estable' | 'aparece' | 'sin coca'
  /** Range that held 8 of every 10 similar municipalities the following year. */
  rango: [low: number, high: number]
}

/** Values of each municipality, in the order of `factores`, next to the typical ones. */
export interface Associations {
  factores: { clave: string; con_coca: number; sin_coca: number }[]
  municipios: Record<string, (number | null)[]>
}

export interface CocaData {
  /** Missing while the server still runs an older version. */
  associations?: Associations
  trends: { resumen: { desde: number; ano: number }; municipios: Record<string, Trend> }
  summary: { ano: number; hectareas: number; municipios: number; destruidos: number }
  municipalities: FeatureCollection<Polygon | MultiPolygon, Municipality>
}
