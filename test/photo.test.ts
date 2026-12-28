import { expect, it } from 'vitest'
import { bestPhoto, measurePhoto, photoDate, tileAt } from '../src/lib/photo'

const image = (values: number[][]) => Uint8ClampedArray.from(values.flatMap((p) => [...p, 255]))

it('mide las nubes y el detalle', () => {
  const flat = measurePhoto(image(Array(9).fill([60, 90, 50])), 3)
  expect(flat).toEqual({ pale: 0, detail: 0 })
  const cloud = measurePhoto(image(Array(9).fill([220, 222, 230])), 3)
  expect(cloud.pale).toBe(1)
  const dot = Array(9).fill([60, 90, 50])
  dot[4] = [60, 100, 50]
  expect(measurePhoto(image(dot), 3).detail).toBe(1600)
})

it('cambia de versión solo si gana con claridad y no tiene nubes', () => {
  expect(bestPhoto([{ pale: 0, detail: 108 }, { pale: 0, detail: 317 }])).toBe(1)
  expect(bestPhoto([{ pale: 0, detail: 100 }, { pale: 0, detail: 140 }])).toBe(0)
  expect(bestPhoto([{ pale: 0.6, detail: 20 }, { pale: 0, detail: 5 }])).toBe(1)
  expect(bestPhoto([{ pale: 0.96, detail: 3 }, { pale: 0.96, detail: 3 }])).toBeNull()
  expect(bestPhoto([{ pale: 0, detail: 10 }, null])).toBe(0)
})

it('lee la fecha de Esri', () => {
  expect(photoDate(20231021)?.toISOString().slice(0, 10)).toBe('2023-10-21')
  expect(photoDate(null)).toBeNull()
})

it('ubica la tesela del centro, también al dar la vuelta al mundo', () => {
  expect(tileAt(0, 0, 1)).toEqual([1, 1])
  expect(tileAt(-74.0721 + 360, 4.711, 14)).toEqual([4820, 7977])
})
