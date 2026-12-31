export interface PhotoQuality {
  /** Share that looks like cloud, from 0 to 1: white or light gray, and smooth. */
  pale: number
  /** How much pixels differ from their neighbors. */
  detail: number
}

/** With more cloud than this, the photo counts as covered. Measured beaches, salt flats and cities reach 0.15. */
const CLOUDY = 0.25
/** Sand and shallow water have more color than a cloud, and roofs have more edges. */
const MAX_TINT = 25
const MAX_EDGE = 12
/** An earlier version must win clearly, because it is usually older. */
const CLEARLY_BETTER = 1.5

export function measurePhoto(data: Uint8ClampedArray, width: number): PhotoQuality {
  const height = data.length / 4 / width
  let pale = 0
  let detail = 0
  let inner = 0
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4
      const high = Math.max(data[at]!, data[at + 1]!, data[at + 2]!)
      const low = Math.min(data[at]!, data[at + 1]!, data[at + 2]!)
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) continue
      const green = at + 1
      const edge =
        4 * data[green]! - data[green - 4]! - data[green + 4]! - data[green - width * 4]! - data[green + width * 4]!
      if (low > 140 && high - low < MAX_TINT && Math.abs(edge) < MAX_EDGE) pale++
      detail += edge * edge
      inner++
    }
  }
  return { pale: inner ? pale / inner : 0, detail: inner ? detail / inner : 0 }
}

/** Picks the sharpest version. They go from newest to oldest. Returns null if all are covered. */
export function bestPhoto(options: (PhotoQuality | null)[]): number | null {
  let best: number | null = null
  options.forEach((option, index) => {
    if (!option || option.pale > CLOUDY) return
    const current = best === null ? null : options[best]!
    if (!current || option.detail > current.detail * CLEARLY_BETTER) best = index
  })
  return best
}

export function tileAt(lon: number, lat: number, z: number): [x: number, y: number] {
  const size = 2 ** z
  const wrapped = (((lon + 180) % 360) + 360) % 360
  const y = (1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2
  return [Math.floor((wrapped / 360) * size), Math.floor(y * size)]
}

/** Esri writes the date as 20231021. */
export function photoDate(value: number | null | undefined): Date | null {
  const match = /^(\d{4})(\d{2})(\d{2})$/.exec(String(value ?? ''))
  return match ? new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))) : null
}
