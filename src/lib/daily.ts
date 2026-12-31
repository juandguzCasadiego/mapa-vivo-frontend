const HOUR = 3_600_000
/** The satellite passes around 13:30 solar time, and the image takes about 4 hours to be published. */
const READY_AT_HOURS = 17.5

/** Last day with a full daily photo at that longitude, such as 2026-12-28. */
export function latestDailyDate(lon: number, now: number): string {
  const wrapped = ((((lon + 180) % 360) + 360) % 360) - 180
  const solar = now + (wrapped / 15) * HOUR
  return new Date(solar - READY_AT_HOURS * HOUR).toISOString().slice(0, 10)
}
