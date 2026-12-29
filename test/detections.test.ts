import { expect, it } from 'vitest'
import { areasInView, readBuildings, type BuildingsResponse } from '../src/data/buildings'
import { buildingLines, settlementLines } from '../src/lib/format'

it('describe un edificio solo', () => {
  const base = { departamento: 'Vaupés', area: 42, vecino: 1318, senal: 'alta' as const, enSelva: true, revisado: '2026-12-27', visto: '2026-12-27' }
  expect(buildingLines(base)).toEqual([
    'Techo solo en selva',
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

const response: BuildingsResponse = {
  summary: { actualizado: '2026-12-29T10:20:00Z' },
  total: 900,
  areaDegrees: 0.5,
  departments: [
    { name: 'Vaupés', count: 300, bounds: [-72, -1.2, -69.2, 2] },
    { name: 'Antioquia', count: 600, bounds: [-77.1, 5.4, -73.9, 8.9] },
  ],
  rows: [
    [-70.2, 1.2, 0, 42, 318, 94, 0.01, '2026-12-27', '2026-12-27'],
    [-70.1, 1.4, 0, 30, 120, 20, 0.1, '2026-12-27', null],
    [-75.5, 6.2, 1, 30, 120, null, null, null, null],
  ],
}

it('lee la muestra y ordena los departamentos', () => {
  const data = readBuildings(response)
  expect(data.departments.map((d) => d.name)).toEqual(['Antioquia', 'Vaupés'])
  expect(data.sample.map(({ properties: p }) => [p.departamento, p.senal, p.enSelva])).toEqual([
    ['Vaupés', 'alta', true],
    ['Vaupés', 'media', false],
    ['Antioquia', 'sin revisar', false],
  ])
})

it('pide solo las zonas de la vista que tocan a Colombia', () => {
  const data = readBuildings(response)
  expect(areasInView({ west: -75.6, south: 6.1, east: -74.9, north: 6.6 }, data)).toEqual(['-152/12', '-152/13', '-151/12', '-151/13', '-150/12', '-150/13'])
  expect(areasInView({ west: 10, south: 40, east: 11, north: 41 }, data)).toEqual([])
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
