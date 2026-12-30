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

it('no confunde la arena, el agua clara ni los techos con nubes', () => {
  const pale = (pixels: number[][]) => measurePhoto(image(pixels), 3).pale
  expect(pale(Array(9).fill([252, 246, 222]))).toBe(0)
  expect(pale(Array(9).fill([160, 200, 200]))).toBe(0)
  const roof = Array(9).fill([90, 95, 80])
  roof[4] = [230, 230, 232]
  expect(pale(roof)).toBe(0)
})

const clear = (detail: number) => ({ pale: 0, detail })
const covered = { pale: 0.9, detail: 5 }

it('usa una versión más vieja solo si gana con claridad', () => {
  expect(bestPhoto([clear(108), clear(317)])).toBe(1)
  expect(bestPhoto([clear(100), clear(140)])).toBe(0)
  expect(bestPhoto([clear(10), covered])).toBe(0)
  expect(bestPhoto([covered, clear(5)])).toBe(1)
  expect(bestPhoto([covered, covered])).toBeNull()
})

it('lee la fecha de Esri', () => {
  expect(photoDate(20231021)?.toISOString().slice(0, 10)).toBe('2023-10-21')
  expect(photoDate(null)).toBeNull()
})

it('ubica la tesela del centro, también al dar la vuelta al mundo', () => {
  expect(tileAt(0, 0, 1)).toEqual([1, 1])
  expect(tileAt(-74.0721 + 360, 4.711, 14)).toEqual([4820, 7977])
})
