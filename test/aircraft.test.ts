import { expect, it } from 'vitest'
import { dropStale } from '../src/data/useAircraft'
import { aircraftSummary } from '../src/lib/format'

const now = Date.parse('2026-12-28T20:00:00Z')
const error = 'adsb.fi está saturado. Nuevo intento en 30 segundos.'

it('conserva los aviones tras un fallo y los quita a los tres minutos', () => {
  const state = { items: [], receivedAt: now, error }
  expect(dropStale(state, now + 170_000)).toBe(state)
  expect(dropStale(state, now + 190_000)).toEqual({ items: [], receivedAt: 0, error })
})

it('explica el estado de los aviones', () => {
  expect(aircraftSummary({ items: [1, 2], receivedAt: now, error: null }, now)).toBe('2 en esta zona')
  expect(aircraftSummary({ items: [1], receivedAt: now - 20_000, error }, now)).toBe('Datos de hace menos de un minuto')
  expect(aircraftSummary({ items: [1], receivedAt: now - 120_000, error }, now)).toBe('Datos de hace 2 minutos')
  expect(aircraftSummary({ items: [], receivedAt: 0, error }, now)).toBe(error)
  expect(aircraftSummary({ items: [], receivedAt: 0, error: null }, now)).toBe('Conectando')
})
