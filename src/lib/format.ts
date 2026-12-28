const relative = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })
const dateTime = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeStyle: 'short' })

export function ago(iso: string, now: number): string {
  const minutes = Math.round((Date.parse(iso) - now) / 60_000)
  if (Math.abs(minutes) < 60) return relative.format(minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) return relative.format(hours, 'hour')
  return relative.format(Math.round(hours / 24), 'day')
}

export function longDate(iso: string): string {
  return dateTime.format(new Date(iso))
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
