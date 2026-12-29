import type { Settlement } from '../data/useSettlements'

const relative = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })
const dateTime = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeStyle: 'short' })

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

/** Mientras haya aviones en pantalla, un fallo se cuenta como retraso y no como error. */
export function aircraftSummary({ visible, receivedAt, error }: AircraftSummary, now: number): string {
  if (!receivedAt) return error ?? 'Conectando'
  if (!error) return visible ? `${visible} a la vista` : 'Ninguno a la vista'
  const seconds = Math.max(0, Math.round((now - receivedAt) / 1000))
  return seconds < 60 ? 'Datos de hace menos de un minuto' : `Datos de ${ago(new Date(receivedAt).toISOString(), now)}`
}

export function longDate(iso: string): string {
  return dateTime.format(new Date(iso))
}

const day = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeZone: 'UTC' })

export function shortDate(date: Date): string {
  return day.format(date)
}

export function settlementLines(s: Pick<Settlement, 'zona' | 'confianza' | 'modelos' | 'edificios' | 'nuevo' | 'imagen'>): string[] {
  return [
    s.nuevo ? 'Posible caserío sin confirmar' : 'Caserío detectado',
    s.zona,
    `Confianza ${Math.round(s.confianza * 100)} %, coinciden ${s.modelos} de 4 modelos`,
    s.nuevo ? 'Sin edificios conocidos cerca. Puede ser reciente o una falsa alarma.' : `${s.edificios} edificios conocidos cerca`,
    `Imagen del ${shortDate(new Date(s.imagen))}`,
  ]
}

export function latitude(value: number, decimals = 5): string {
  return `${Math.abs(value).toFixed(decimals)}° ${value < 0 ? 'S' : 'N'}`
}

export function longitude(value: number, decimals = 5): string {
  const wrapped = ((((value + 180) % 360) + 360) % 360) - 180
  return `${Math.abs(wrapped).toFixed(decimals)}° ${wrapped < 0 ? 'O' : 'E'}`
}

export function satelliteName(platform: string): string {
  return platform.replace(/^sentinel-2(.)$/, (_, letter: string) => `Sentinel-2${letter.toUpperCase()}`)
}
