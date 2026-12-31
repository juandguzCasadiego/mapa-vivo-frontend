import { expect, it } from 'vitest'
import { areasInView, readBuildings, type BuildingsResponse } from '../src/data/buildings'
import { associationRows } from '../src/map/associations'
import { linePoints } from '../src/map/sparkline'
import { groupAreasInView, readGroups } from '../src/data/groups'
import { buildingLines, cocaLines, groupLines, settlementLines } from '../src/lib/format'

it('describes an isolated building', () => {
  const base = { departamento: 'Vaupés', area: 42, vecino: 1318, senal: 'alta' as const, enSelva: true, revisado: '2026-12-27', visto: '2026-12-27' }
  expect(buildingLines(base)).toEqual([
    'Isolated roof in forest',
    'Vaupés',
    '42 m², the nearest one is 1,318 m away',
    'Clearly visible from the satellite',
    'Last seen on December 27, 2026',
  ])
  expect(buildingLines({ ...base, enSelva: false, senal: 'baja', visto: '2026-10-01' }).slice(-2)).toEqual([
    'Last seen on October 1, 2026',
    'Checked on December 27, 2026',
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

it('reads the sample and sorts the departments', () => {
  const data = readBuildings(response)
  expect(data.departments.map((d) => d.name)).toEqual(['Antioquia', 'Vaupés'])
  expect(data.sample.map(({ properties: p }) => [p.departamento, p.senal, p.enSelva])).toEqual([
    ['Vaupés', 'alta', true],
    ['Vaupés', 'media', false],
    ['Antioquia', 'sin revisar', false],
  ])
})

it('requests only the areas in view that touch Colombia', () => {
  const data = readBuildings(response)
  expect(areasInView({ west: -75.6, south: 6.1, east: -74.9, north: 6.6 }, data)).toEqual(['-152/12', '-152/13', '-151/12', '-151/13', '-150/12', '-150/13'])
  expect(areasInView({ west: 10, south: 40, east: 11, north: 41 }, data)).toEqual([])
})

it('reads the small groups and requests only the areas in view', () => {
  const [group, photo] = readGroups([[-81.47448, 12.39995, 1, 3, 250], [-81.47443, 12.40001, 1, 3, null, '2021-04-11']], ['Antioquia', 'San Andrés y Providencia'])
  expect(group!.geometry.coordinates).toEqual([-81.47448, 12.39995])
  expect(groupLines(group!.properties).slice(0, 3)).toEqual([
    'Group of 3 roofs',
    'San Andrés y Providencia',
    '250 m² in total, with no other building within 100 m',
  ])
  expect(groupLines(photo!.properties)).toEqual(['Group of 3 roofs', 'San Andrés y Providencia', 'Seen in the photo from April 11, 2021'])
  const index = { areaDegrees: 0.5, zonas: ['-163/24', '-151/12'] }
  expect(groupAreasInView({ west: -81.48, south: 12.39, east: -81.47, north: 12.41 }, index)).toEqual(['-163/24'])
  expect(groupAreasInView({ west: 10, south: 40, east: 11, north: 41 }, index)).toEqual([])
})

it('describes the coca of a municipality without pointing to any place', () => {
  const lines = cocaLines({ codigo: '54810', municipio: 'Tibú', departamento: 'Norte de Santander', hectareas: 25911.4, antes: 23030, destruidos: 7 }, 2024)
  expect(lines[2]).toBe('25,911 hectares of coca in 2024, 23,030 in 2023')
  expect(lines[3]).toBe('7 labs and other facilities destroyed in 2024')
  expect(lines[4]).toBe('This is the total for the municipality. It does not point to any house or farm.')
  const one = cocaLines({ codigo: '05001', municipio: 'Medellín', departamento: 'Antioquia', hectareas: 0, antes: 0, destruidos: 1 }, 2024)
  expect(one[3]).toBe('1 lab or other facility destroyed in 2024')
  const trend = { serie: [0, 10, 5], tendencia: 'estable' as const, rango: [19839.4, 37129.6] as [number, number] }
  const withTrend = cocaLines({ codigo: '54810', municipio: 'Tibú', departamento: '', hectareas: 25911, antes: 23030, destruidos: 7 }, 2024, trend)
  expect(withTrend[3]).toBe('Trend since 2021: stable')
  expect(withTrend[4]).toBe('Likely range in 2025: 19,839 to 37,130 hectares')
  expect(linePoints(trend.serie)).toBe('0.0,55.0 120.0,3.0 240.0,29.0')
})

it('compares a municipality with the typical ones', () => {
  const associations = {
    factores: [{ clave: 'via', con_coca: 25.6, sin_coca: 7.1 }, { clave: 'pobreza', con_coca: 0.473, sin_coca: 0.361 }],
    municipios: { '19212': [3.2, null] },
  }
  expect(associationRows(associations, '19212')).toEqual([
    ['To a national road', '3.2 km', '26 km', '7.1 km'],
    ['Extreme poverty', 'No data', '47%', '36%'],
  ])
  expect(associationRows(associations, '00000')).toEqual([])
})

it('describes a settlement', () => {
  expect(settlementLines({ zona: 'Quibdó, Chocó', confianza: 0.816, modelos: 4, edificios: 12, imagen: '2026-11-03' })).toEqual([
    'Detected settlement',
    'Quibdó, Chocó',
    'Confidence 82%, 4 of 4 models agree',
    '12 known buildings nearby',
    'Image from November 3, 2026',
  ])
})
