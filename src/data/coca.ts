import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson'

/** Datos oficiales de un municipio entero. No describen ningún lugar en particular. */
export interface Municipality {
  /** Código del DANE. */
  codigo: string
  municipio: string
  departamento: string
  hectareas: number
  /** Hectáreas del año anterior. */
  antes: number
  /** Laboratorios y otra infraestructura destruida ese año. */
  destruidos: number
}

export interface Trend {
  /** Hectáreas de cada año, desde 2001. */
  serie: number[]
  tendencia: 'sube' | 'baja' | 'estable' | 'aparece' | 'sin coca'
  /** Rango en el que cayeron 8 de cada 10 municipios parecidos al año siguiente. */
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
