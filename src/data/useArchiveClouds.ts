import { useEffect, useState } from 'react'
import { archiveTile } from '../map/style'

/** Con más parte clara que esto, la foto se considera tapada. En las ciudades medidas llega a 0,16. */
const CLOUDY = 0.25
const MAX_LEVEL = 17

/** Parte de la imagen que es blanca o gris clara, de 0 a 1. */
export function paleShare(data: Uint8ClampedArray): number {
  let pale = 0
  for (let i = 0; i < data.length; i += 4) {
    const high = Math.max(data[i]!, data[i + 1]!, data[i + 2]!)
    const low = Math.min(data[i]!, data[i + 1]!, data[i + 2]!)
    if (low > 140 && high - low < 45) pale++
  }
  return data.length ? pale / (data.length / 4) : 0
}

export function tileAt(lon: number, lat: number, z: number): [x: number, y: number] {
  const size = 2 ** z
  const wrapped = (((lon + 180) % 360) + 360) % 360
  const y = (1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2
  return [Math.floor((wrapped / 360) * size), Math.floor(y * size)]
}

async function measure(url: string, signal: AbortSignal): Promise<number> {
  const response = await fetch(url, { signal })
  if (!response.ok) return 0
  const image = await createImageBitmap(await response.blob())
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const context = canvas.getContext('2d', { willReadFrequently: true })!
  context.drawImage(image, 0, 0, 64, 64)
  return paleShare(context.getImageData(0, 0, 64, 64).data)
}

/** Mira si las nubes tapan la foto de archivo en el centro de la vista. */
export function useArchiveClouds(center: [number, number] | null, zoom: number): boolean {
  const [cloudyUrl, setCloudyUrl] = useState<string | null>(null)
  const level = Math.min(MAX_LEVEL, Math.floor(zoom))
  const url = center ? archiveTile(level, ...tileAt(center[0], center[1], level)) : null

  useEffect(() => {
    if (!url) return
    const controller = new AbortController()
    measure(url, controller.signal)
      .then((share) => setCloudyUrl(share > CLOUDY ? url : null))
      // Si no se puede medir, se muestra la foto como siempre.
      .catch(() => {})
    return () => controller.abort()
  }, [url])

  return url !== null && cloudyUrl === url
}
