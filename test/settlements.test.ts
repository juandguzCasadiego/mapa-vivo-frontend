import { expect, it } from 'vitest'
import { splitSettlements, type SettlementCollection } from '../src/data/useSettlements'
import { settlementLines } from '../src/lib/format'

const base = { zona: 'Quibdó, Chocó', confianza: 0.816, modelos: 4, edificios: 12, nuevo: false, imagen: '2026-11-03' }

it('distingue un caserío conocido de una sospecha', () => {
  expect(settlementLines(base)).toEqual([
    'Caserío detectado',
    'Quibdó, Chocó',
    'Confianza 82 %, coinciden 4 de 4 modelos',
    '12 edificios conocidos cerca',
    'Imagen del 3 de noviembre de 2026',
  ])
  const doubt = settlementLines({ ...base, nuevo: true, edificios: 0 })
  expect(doubt[0]).toBe('Posible caserío sin confirmar')
  expect(doubt[3]).toContain('falsa alarma')
})

it('separa los caseríos conocidos de las sospechas', () => {
  const feature = (id: string, nuevo: boolean) => ({ properties: { id, nuevo } })
  const data = { features: [feature('a', false), feature('b', true)] } as unknown as SettlementCollection
  expect(splitSettlements(data).map((list) => list.map((f) => f.properties.id))).toEqual([['a'], ['b']])
  expect(splitSettlements(null)).toEqual([[], []])
})
