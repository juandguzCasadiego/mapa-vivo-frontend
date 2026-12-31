import type { Building } from '../data/buildings'
import type { Municipality, Trend } from '../data/coca'
import type { Group } from '../data/groups'
import type { Settlement } from '../data/useDetections'

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
const dateTime = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeStyle: 'short' })

export function ago(iso: string, now: number): string {
  const minutes = Math.round((Date.parse(iso) - now) / 60_000)
  if (Math.abs(minutes) < 60) return relative.format(minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) return relative.format(hours, 'hour')
  return relative.format(Math.round(hours / 24), 'day')
}

interface AircraftSummary {
  visible: number
  receivedAt: number
  error: string | null
}

/** While there are aircraft on screen, a failure is reported as a delay and not as an error. */
export function aircraftSummary({ visible, receivedAt, error }: AircraftSummary, now: number): string {
  if (!receivedAt) return error ?? 'Connecting'
  if (!error) return visible ? `${visible} in view` : 'None in view'
  const seconds = Math.max(0, Math.round((now - receivedAt) / 1000))
  return seconds < 60 ? 'Data from less than a minute ago' : `Data from ${ago(new Date(receivedAt).toISOString(), now)}`
}

export function longDate(iso: string): string {
  return dateTime.format(new Date(iso))
}

const day = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' })

export function shortDate(date: Date): string {
  return day.format(date)
}

export function settlementLines(s: Omit<Settlement, 'nuevo'>): string[] {
  return [
    'Detected settlement',
    s.zona,
    `Confidence ${Math.round(s.confianza * 100)}%, ${s.modelos} of 4 models agree`,
    `${s.edificios} known buildings nearby`,
    `Image from ${shortDate(new Date(s.imagen))}`,
  ]
}

export function buildingLines({ departamento, area, vecino, senal, enSelva, revisado, visto }: Building): string[] {
  const date = (value: string) => shortDate(new Date(value))
  const seen = {
    alta: 'Clearly visible from the satellite',
    media: 'Barely visible from the satellite',
    baja: 'Not visible. It may be under trees or no longer exist.',
    'sin revisar': 'No clear image yet',
  }
  // MapLibre drops empty properties, so they may arrive undefined.
  return [
    enSelva ? 'Isolated roof in forest' : 'Isolated roof',
    departamento,
    `${area} m², the nearest one is ${vecino.toLocaleString('en-US')} m away`,
    seen[senal],
    ...(visto ? [`Last seen on ${date(visto)}`] : []),
    ...(revisado && revisado !== visto ? [`Checked on ${date(revisado)}`] : []),
  ]
}

export function groupLines({ departamento, techos, area, foto }: Group): string[] {
  return [
    `Group of ${techos} roofs`,
    departamento,
    ...(foto
      ? [`Seen in the photo from ${shortDate(new Date(foto))}`]
      : [
          `${(area ?? 0).toLocaleString('en-US')} m² in total, with no other building within 100 m`,
          'From Google and Microsoft data. Not checked by satellite.',
        ]),
  ]
}

const TREND: Record<Trend['tendencia'], string> = {
  sube: 'rising',
  baja: 'falling',
  estable: 'stable',
  aparece: 'new',
  'sin coca': 'no coca',
}

export function cocaLines(
  { municipio, departamento, hectareas, antes, destruidos }: Municipality,
  year: number,
  trend?: Trend,
): string[] {
  const number = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: n < 10 ? 1 : 0 })
  return [
    municipio,
    departamento,
    `${number(hectareas)} hectares of coca in ${year}, ${number(antes)} in ${year - 1}`,
    ...(trend ? [`Trend since ${year - 3}: ${TREND[trend.tendencia]}`] : []),
    ...(trend && hectareas >= 1 ? [`Likely range in ${year + 1}: ${number(trend.rango[0])} to ${number(trend.rango[1])} hectares`] : []),
    destruidos === 1
      ? `1 lab or other facility destroyed in ${year}`
      : `${number(destruidos)} labs and other facilities destroyed in ${year}`,
    'This is the total for the municipality. It does not point to any house or farm.',
  ]
}

export function latitude(value: number, decimals = 5): string {
  return `${Math.abs(value).toFixed(decimals)}° ${value < 0 ? 'S' : 'N'}`
}

export function longitude(value: number, decimals = 5): string {
  const wrapped = ((((value + 180) % 360) + 360) % 360) - 180
  return `${Math.abs(wrapped).toFixed(decimals)}° ${wrapped < 0 ? 'W' : 'E'}`
}

export function satelliteName(platform: string): string {
  return platform.replace(/^sentinel-2(.)$/, (_, letter: string) => `Sentinel-2${letter.toUpperCase()}`)
}
