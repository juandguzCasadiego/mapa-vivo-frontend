import { expect, it } from 'vitest'
import { readBuildings } from '../src/data/buildings'
import { buildingLines, settlementLines } from '../src/lib/format'

it('describe un edificio solo', () => {
  const base = { departamento: 'Vaupés', area: 42, vecino: 1318, senal: 'alta' as const, enSelva: true, revisado: '2026-12-27', visto: '2026-12-27' }
  expect(buildingLines(base)).toEqual([
    'Edificio solo en selva',
    'Vaupés',
    '42 m², el más cercano está a 1318 m'.replace('1318', (1318).toLocaleString('es-CO')),
    'Se nota con claridad en el satélite',
    'Visto por última vez el 27 de diciembre de 2026',
  ])
  expect(buildingLines({ ...base, enSelva: false, senal: 'baja', visto: '2026-10-01' }).slice(-2)).toEqual([
    'Visto por última vez el 1 de octubre de 2026',
    'Revisado el 27 de diciembre de 2026',
  ])
  expect(buildingLines({ ...base, senal: 'sin revisar', revisado: null, visto: null })).toHaveLength(4)
})

it('lee la lista corta y calcula cada departamento', () => {
  const data = readBuildings({
    summary: { actualizado: '2026-12-29T10:20:00Z' },
    departments: ['Vaupés', 'Antioquia'],
    rows: [
      [-70.2, 1.2, 0, 42, 318, 94, 0.01, '2026-12-27', '2026-12-27'],
      [-70.1, 1.4, 0, 30, 120, 20, 0.1, '2026-12-27', null],
      [-75.5, 6.2, 1, 30, 120, null, null, null, null],
    ],
  })
  expect(data.departments).toEqual([
    { name: 'Antioquia', count: 1, bounds: [-75.5, 6.2, -75.5, 6.2] },
    { name: 'Vaupés', count: 2, bounds: [-70.2, 1.2, -70.1, 1.4] },
  ])
  expect(data.collection.features.map((f) => [f.properties.senal, f.properties.enSelva])).toEqual([
    ['alta', true],
    ['media', false],
    ['sin revisar', false],
  ])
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
