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
