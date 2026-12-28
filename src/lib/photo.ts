export interface PhotoQuality {
  /** Parte blanca o gris clara, de 0 a 1. */
  pale: number
  /** Cuánto cambian los píxeles respecto a sus vecinos. */
  detail: number
}

/** Con más parte clara que esto, la foto se considera tapada. En las ciudades medidas llega a 0,16. */
const CLOUDY = 0.25
/** Una versión anterior debe ganar con claridad, porque suele ser más vieja. */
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
      if (low > 140 && high - low < 45) pale++
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) continue
      const green = at + 1
      const edge =
        4 * data[green]! - data[green - 4]! - data[green + 4]! - data[green - width * 4]! - data[green + width * 4]!
      detail += edge * edge
      inner++
    }
  }
  return { pale: pale / (width * height), detail: inner ? detail / inner : 0 }
}

/** "recent" usa la más nueva sin nubes. "detail" acepta una más vieja si es mucho más nítida. */
export type PhotoPriority = 'recent' | 'detail'

/** Elige una versión. Van de la más nueva a la más vieja. Devuelve null si todas están tapadas. */
export function bestPhoto(options: (PhotoQuality | null)[], priority: PhotoPriority): number | null {
  let best: number | null = null
  options.forEach((option, index) => {
    if (!option || option.pale > CLOUDY) return
    const current = best === null ? null : options[best]!
    if (!current || (priority === 'detail' && option.detail > current.detail * CLEARLY_BETTER)) best = index
  })
  return best
}

export function tileAt(lon: number, lat: number, z: number): [x: number, y: number] {
  const size = 2 ** z
  const wrapped = (((lon + 180) % 360) + 360) % 360
  const y = (1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2
  return [Math.floor((wrapped / 360) * size), Math.floor(y * size)]
}

/** Esri escribe la fecha como 20231021. */
export function photoDate(value: number | null | undefined): Date | null {
  const match = /^(\d{4})(\d{2})(\d{2})$/.exec(String(value ?? ''))
  return match ? new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))) : null
}
