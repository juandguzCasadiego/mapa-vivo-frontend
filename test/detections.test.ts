import { expect, it } from 'vitest'
import { buildingLines, settlementLines } from '../src/lib/format'

it('describe un edificio solo', () => {
  const base = { zona: 'Mitú, Vaupés', area: 42, vecino: 318, senal: 'alta' as const, imagen: '2026-11-19' }
  expect(buildingLines(base)).toEqual([
    'Edificio solo',
    'Mitú, Vaupés',
    '42 m², el más cercano está a 318 m',
    'Se nota en la imagen del 19 de noviembre de 2026',
  ])
  expect(buildingLines({ ...base, vecino: null })[2]).toBe('42 m², sin otros en la zona')
  expect(buildingLines({ ...base, senal: 'baja' })[3]).toContain('No se distingue')
})

it('describe un caserío', () => {
  expect(settlementLines({ zona: 'Quibdó, Chocó', confianza: 0.816, modelos: 4, edificios: 12, imagen: '2026-11-03' })).toEqual([
    'Caserío detectado',
    'Quibdó, Chocó',
    'Confianza 82 %, coinciden 4 de 4 modelos',
    '12 edificios conocidos cerca',
    'Imagen del 3 de noviembre de 2026',
  ])
})
