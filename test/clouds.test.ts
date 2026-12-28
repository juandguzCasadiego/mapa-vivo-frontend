import { expect, it } from 'vitest'
import { paleShare, tileAt } from '../src/data/useArchiveClouds'

it('distingue nubes de vegetación y techos de color', () => {
  const pixels = [[220, 222, 230], [150, 155, 160], [60, 90, 50], [210, 120, 90]].flatMap((p) => [...p, 255])
  expect(paleShare(Uint8ClampedArray.from(pixels))).toBe(0.5)
  expect(paleShare(new Uint8ClampedArray())).toBe(0)
})

it('ubica la tesela del centro, también al dar la vuelta al mundo', () => {
  expect(tileAt(0, 0, 1)).toEqual([1, 1])
  expect(tileAt(-74.0721, 4.711, 14)).toEqual([4820, 7977])
  expect(tileAt(-74.0721 + 360, 4.711, 14)).toEqual([4820, 7977])
})
