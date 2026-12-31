import { expect, it } from 'vitest'
import { sharpTileSize } from '../src/map/style'

/** Level that MapLibre requests for a tile of this size. */
const level = (zoom: number, tileSize: number) => Math.round(zoom + Math.log2(512 / tileSize))

it('never stretches the photo on a normal screen', () => {
  for (let zoom = 3; zoom < 18; zoom += 0.1) {
    const pixelsNeeded = 512 * 2 ** zoom
    expect(256 * 2 ** level(zoom, sharpTileSize(1))).toBeGreaterThanOrEqual(pixelsNeeded * 0.99)
  }
})

it('requests one more level on dense screens', () => {
  expect(level(15, sharpTileSize(2))).toBe(level(15, 256) + 1)
})
