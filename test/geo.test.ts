import { describe, expect, it } from 'vitest'
import type { Aircraft } from '../src/data/api'
import { advance, covering, distanceNm, parseCoordinates, ticks } from '../src/lib/geo'
import { ago, latitude, longitude, satelliteName } from '../src/lib/format'

const plane: Aircraft = {
  id: 'a', callsign: null, type: null, lon: 0, lat: 0, altitude: 9000, speed: 900, heading: 90, age: 0,
}

describe('aircraft movement', () => {
  it('covers the right distance to the east', () => {
    const [lon, lat] = advance(plane, 60)
    expect(distanceNm([0, 0], [lon, lat]) * 1.852).toBeCloseTo(15, 1)
    expect(lat).toBeCloseTo(0, 6)
  })
  it('does not move those on the ground or project more than a minute', () => {
    expect(advance({ ...plane, altitude: 0 }, 30)).toEqual([0, 0])
    expect(advance(plane, 600)).toEqual(advance(plane, 60))
  })
})

describe('coordinates', () => {
  it('accepts a comma or a space', () => {
    expect(parseCoordinates('4.711, -74.072')).toEqual({ lat: 4.711, lon: -74.072 })
    expect(parseCoordinates('4.711 -74.072')).toEqual({ lat: 4.711, lon: -74.072 })
  })
  it('rejects text and values out of range', () => {
    expect(parseCoordinates('Bogotá')).toBeNull()
    expect(parseCoordinates('95, 10')).toBeNull()
  })
  it('writes the hemisphere', () => {
    expect(latitude(-34.6, 1)).toBe('34.6° S')
    expect(longitude(-74.07, 2)).toBe('74.07° W')
    expect(longitude(190, 0)).toBe('170° W')
  })
})

describe('satellite of the area', () => {
  const layers = [{ id: 'east', bounds: [-106, -60, -15, 60] as [number, number, number, number] }]
  it('finds the one covering the point even after the map wraps around', () => {
    expect(covering(layers, [-74, 4])?.id).toBe('east')
    expect(covering(layers, [286, 4])?.id).toBe('east')
    expect(covering(layers, [10, 45])).toBeUndefined()
  })
})

describe('border marks', () => {
  it('uses round values and respects the maximum', () => {
    expect(ticks(-74.12, -73.98, 8)).toEqual({ values: [-74.12, -74.1, -74.08, -74.06, -74.04, -74.02, -74, -73.98], decimals: 2, step: 0.02 })
    expect(ticks(-180, 180, 6).values.length).toBeLessThanOrEqual(13)
  })
})

describe('texts', () => {
  it('picks the time unit', () => {
    const now = Date.parse('2026-12-28T12:00:00Z')
    expect(ago('2026-12-28T11:48:00Z', now)).toBe('12 minutes ago')
    expect(ago('2026-12-25T12:00:00Z', now)).toBe('3 days ago')
  })
  it('names the satellite', () => {
    expect(satelliteName('sentinel-2a')).toBe('Sentinel-2A')
  })
})
