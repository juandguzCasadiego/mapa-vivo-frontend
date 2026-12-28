const HOUR = 3_600_000
/** El satélite pasa hacia las 13:30, hora solar, y la imagen tarda unas 4 horas en publicarse. */
const READY_AT_HOURS = 17.5

/** Último día con la foto diaria completa en esa longitud, como 2026-12-28. */
export function latestDailyDate(lon: number, now: number): string {
  const wrapped = ((((lon + 180) % 360) + 360) % 360) - 180
  const solar = now + (wrapped / 15) * HOUR
  return new Date(solar - READY_AT_HOURS * HOUR).toISOString().slice(0, 10)
}
