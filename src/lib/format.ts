import type { Building } from '../data/buildings'
import type { Municipality, Trend } from '../data/coca'
import type { Group } from '../data/groups'
import type { Settlement } from '../data/useDetections'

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

export function settlementLines(s: Omit<Settlement, 'nuevo'>): string[] {
  return [
    'Caserío detectado',
    s.zona,
    `Confianza ${Math.round(s.confianza * 100)} %, coinciden ${s.modelos} de 4 modelos`,
    `${s.edificios} edificios conocidos cerca`,
    `Imagen del ${shortDate(new Date(s.imagen))}`,
  ]
}

export function buildingLines({ departamento, area, vecino, senal, enSelva, revisado, visto }: Building): string[] {
  const date = (value: string) => shortDate(new Date(value))
  const seen = {
    alta: 'Se nota con claridad en el satélite',
    media: 'Se nota poco en el satélite',
    baja: 'No se distingue. Puede estar tapado por árboles o ya no existir.',
    'sin revisar': 'Todavía sin una imagen despejada',
  }
  // MapLibre omite las propiedades vacías, así que pueden llegar sin definir.
  return [
    enSelva ? 'Techo solo en selva' : 'Techo solo',
    departamento,
    `${area} m², el más cercano está a ${vecino.toLocaleString('es-CO')} m`,
    seen[senal],
    ...(visto ? [`Visto por última vez el ${date(visto)}`] : []),
    ...(revisado && revisado !== visto ? [`Revisado el ${date(revisado)}`] : []),
  ]
}

export function groupLines({ departamento, techos, area, foto }: Group): string[] {
  return [
    `Grupo de ${techos} techos`,
    departamento,
    ...(foto
      ? [`Visto en la foto del ${shortDate(new Date(foto))}`]
      : [
          `${(area ?? 0).toLocaleString('es-CO')} m² entre todos, sin otro edificio a menos de 100 m`,
          'Según los datos de Google y Microsoft. No se revisa en el satélite.',
        ]),
  ]
}

export function cocaLines(
  { municipio, departamento, hectareas, antes, destruidos }: Municipality,
  year: number,
  trend?: Trend,
): string[] {
  const number = (n: number) => n.toLocaleString('es-CO', { maximumFractionDigits: n < 10 ? 1 : 0 })
  return [
    municipio,
    departamento,
    `${number(hectareas)} hectáreas de coca en ${year}, ${number(antes)} en ${year - 1}`,
    ...(trend ? [`Tendencia desde ${year - 3}: ${trend.tendencia}`] : []),
    ...(trend && hectareas >= 1 ? [`Rango probable en ${year + 1}: ${number(trend.rango[0])} a ${number(trend.rango[1])} hectáreas`] : []),
    destruidos === 1
      ? `1 laboratorio u otra instalación destruida en ${year}`
      : `${number(destruidos)} laboratorios y otras instalaciones destruidos en ${year}`,
    'Es el total del municipio. No señala ninguna casa ni finca.',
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
