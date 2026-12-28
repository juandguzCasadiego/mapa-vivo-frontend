import { expect, it } from 'vitest'
import { dropStale } from '../src/data/useAircraft'
import { aircraftSummary } from '../src/lib/format'
import { inView } from '../src/lib/geo'

const now = Date.parse('2026-12-28T20:00:00Z')
const error = 'adsb.fi está saturado. Nuevo intento en 30 segundos.'

it('conserva los aviones tras un fallo y los quita a los tres minutos', () => {
  const state = { items: [], receivedAt: now, error }
  expect(dropStale(state, now + 170_000)).toBe(state)
  expect(dropStale(state, now + 190_000)).toEqual({ items: [], receivedAt: 0, error })
})

it('explica el estado de los aviones', () => {
  expect(aircraftSummary({ visible: 2, receivedAt: now, error: null }, now)).toBe('2 a la vista')
  expect(aircraftSummary({ visible: 1, receivedAt: now - 20_000, error }, now)).toBe('Datos de hace menos de un minuto')
  expect(aircraftSummary({ visible: 1, receivedAt: now - 120_000, error }, now)).toBe('Datos de hace 2 minutos')
  expect(aircraftSummary({ visible: 0, receivedAt: 0, error }, now)).toBe(error)
  expect(aircraftSummary({ visible: 0, receivedAt: 0, error: null }, now)).toBe('Conectando')
})

it('cuenta solo los aviones dentro de la vista', () => {
  const planes = [{ lon: -73.8, lat: 5.6 }, { lon: -74, lat: 4.7 }, { lon: -179.5, lat: 4.7 }]
  expect(inView(planes, { west: -74.8, south: 4.4, east: -73.4, north: 5.1 })).toEqual([planes[1]])
  expect(inView(planes, { west: 179, south: 4, east: 182, north: 5 })).toEqual([planes[2]])
})
