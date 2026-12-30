import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson'

/** Datos oficiales de un municipio entero. No describen ningún lugar en particular. */
export interface Municipality {
  municipio: string
  departamento: string
  hectareas: number
  /** Hectáreas del año anterior. */
  antes: number
  /** Laboratorios y otra infraestructura destruida ese año. */
  destruidos: number
}

export interface CocaData {
  summary: { ano: number; hectareas: number; municipios: number; destruidos: number }
  municipalities: FeatureCollection<Polygon | MultiPolygon, Municipality>
}
