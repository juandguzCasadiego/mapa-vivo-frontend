import { expect, it } from 'vitest'
import { sharpTileSize } from '../src/map/style'

/** Nivel que pide MapLibre para una tesela de este tamaño. */
const level = (zoom: number, tileSize: number) => Math.round(zoom + Math.log2(512 / tileSize))

it('nunca estira la foto en una pantalla normal', () => {
  for (let zoom = 3; zoom < 18; zoom += 0.1) {
    const pixelsNeeded = 512 * 2 ** zoom
    expect(256 * 2 ** level(zoom, sharpTileSize(1))).toBeGreaterThanOrEqual(pixelsNeeded * 0.99)
  }
})

it('pide un nivel más en pantallas densas', () => {
  expect(level(15, sharpTileSize(2))).toBe(level(15, 256) + 1)
})
