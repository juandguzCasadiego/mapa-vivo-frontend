import { describe, expect, it } from 'vitest'
import type { Aircraft } from '../src/data/api'
import { advance, covering, distanceNm, parseCoordinates, ticks } from '../src/lib/geo'
import { ago, latitude, longitude, satelliteName } from '../src/lib/format'

const plane: Aircraft = {
  id: 'a', callsign: null, type: null, lon: 0, lat: 0, altitude: 9000, speed: 900, heading: 90, age: 0,
}

describe('avance de los aviones', () => {
  it('recorre la distancia correcta hacia el este', () => {
    const [lon, lat] = advance(plane, 60)
    expect(distanceNm([0, 0], [lon, lat]) * 1.852).toBeCloseTo(15, 1)
    expect(lat).toBeCloseTo(0, 6)
  })
  it('no mueve los que están en tierra ni proyecta más de un minuto', () => {
    expect(advance({ ...plane, altitude: 0 }, 30)).toEqual([0, 0])
    expect(advance(plane, 600)).toEqual(advance(plane, 60))
  })
})

describe('coordenadas', () => {
  it('acepta coma o espacio', () => {
    expect(parseCoordinates('4.711, -74.072')).toEqual({ lat: 4.711, lon: -74.072 })
    expect(parseCoordinates('4.711 -74.072')).toEqual({ lat: 4.711, lon: -74.072 })
  })
  it('rechaza texto y valores fuera de rango', () => {
    expect(parseCoordinates('Bogotá')).toBeNull()
    expect(parseCoordinates('95, 10')).toBeNull()
  })
  it('escribe el hemisferio en español', () => {
    expect(latitude(-34.6, 1)).toBe('34.6° S')
    expect(longitude(-74.07, 2)).toBe('74.07° O')
    expect(longitude(190, 0)).toBe('170° O')
  })
})

describe('satélite de la zona', () => {
  const layers = [{ id: 'este', bounds: [-106, -60, -15, 60] as [number, number, number, number] }]
  it('encuentra el que cubre el punto aunque el mapa haya dado la vuelta', () => {
    expect(covering(layers, [-74, 4])?.id).toBe('este')
    expect(covering(layers, [286, 4])?.id).toBe('este')
    expect(covering(layers, [10, 45])).toBeUndefined()
  })
})
