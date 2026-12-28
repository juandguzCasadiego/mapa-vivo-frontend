import { useEffect, useState } from 'react'
import { bestPhoto, measurePhoto, photoDate, tileAt, type PhotoPriority, type PhotoQuality } from '../lib/photo'
import { ARCHIVES, fillTile, type Archive } from '../map/style'

export interface ArchivePhoto {
  archive: Archive
  /** Las nubes tapan todas las versiones en el centro de la vista. */
  cloudy: boolean
  date: Date | null
}

const DEFAULT: ArchivePhoto = { archive: ARCHIVES[0], cloudy: false, date: null }
const TILE = 256

async function measure(url: string, signal: AbortSignal): Promise<PhotoQuality | null> {
  try {
    const response = await fetch(url, { signal })
    if (!response.ok) return null
    const image = await createImageBitmap(await response.blob())
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = TILE
    const context = canvas.getContext('2d', { willReadFrequently: true })!
    context.drawImage(image, 0, 0, TILE, TILE)
    return measurePhoto(context.getImageData(0, 0, TILE, TILE).data, TILE)
  } catch {
    return null
  }
}

async function readDate(archive: Archive, lon: number, lat: number, signal: AbortSignal): Promise<Date | null> {
  const params = new URLSearchParams({
    f: 'json',
    geometry: `${lon},${lat}`,
    geometryType: 'esriGeometryPoint',
    inSR: '4326',
    spatialRel: 'esriSpatialRelIntersects',
    outFields: 'SRC_DATE',
    returnGeometry: 'false',
  })
  try {
    const response = await fetch(`${archive.metadata}/query?${params}`, { signal })
    const body = (await response.json()) as { features?: { attributes: { SRC_DATE: number | null } }[] }
    return photoDate(body.features?.find((f) => f.attributes.SRC_DATE)?.attributes.SRC_DATE)
  } catch {
    return null
  }
}

/** Compara las versiones de la foto en el centro de la vista y busca la fecha de la elegida. */
export function useArchivePhoto(center: [number, number] | null, zoom: number, priority: PhotoPriority): ArchivePhoto {
  const [photo, setPhoto] = useState<ArchivePhoto>(DEFAULT)
  const level = Math.min(18, Math.max(15, Math.floor(zoom) + 1))
  const tile = center ? `${level}/${tileAt(center[0], center[1], level).join('/')}` : null
  const lon = center?.[0].toFixed(5)
  const lat = center?.[1].toFixed(5)

  useEffect(() => {
    if (!tile) return
    const controller = new AbortController()
    const { signal } = controller
    const [z, x, y] = tile.split('/').map(Number) as [number, number, number]
    const choose = async () => {
      let found = await Promise.all(ARCHIVES.map((a) => measure(fillTile(a.tiles, z, x, y), signal)))
      // Las zonas más remotas solo llegan al nivel 17.
      if (z > 17 && !found.some(Boolean)) {
        found = await Promise.all(ARCHIVES.map((a) => measure(fillTile(a.tiles, 17, x >> 1, y >> 1), signal)))
      }
      if (signal.aborted) return
      const best = bestPhoto(found, priority)
      const cloudy = best === null && found.some(Boolean)
      const archive = ARCHIVES[best ?? 0]!
      setPhoto((previous) => ({ archive, cloudy, date: previous.archive === archive ? previous.date : null }))
      const date = await readDate(archive, Number(lon), Number(lat), signal)
      if (!signal.aborted) setPhoto({ archive, cloudy, date })
    }
    void choose()
    return () => controller.abort()
    // La fecha se consulta en el centro, pero solo se repite al cambiar de tesela.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tile, priority])

  return tile ? photo : { ...photo, cloudy: false }
}
