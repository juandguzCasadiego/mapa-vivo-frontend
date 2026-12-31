import type { FeatureCollection, Point } from 'geojson'
import type { Aircraft } from '../data/api'

const EARTH_RADIUS_M = 6_371_000
const RAD = Math.PI / 180
/** After this time without data the aircraft stands still instead of making up its route. */
const MAX_PROJECTION_S = 60

/** Position estimated from heading and speed, so the aircraft moves between batches. */
export function advance(plane: Aircraft, seconds: number): [number, number] {
  if (!plane.speed || plane.heading === null || plane.altitude === 0) return [plane.lon, plane.lat]
  const distance = (plane.speed / 3.6) * Math.min(Math.max(seconds, 0), MAX_PROJECTION_S)
  const dLat = (distance * Math.cos(plane.heading * RAD)) / EARTH_RADIUS_M / RAD
  const dLon = (distance * Math.sin(plane.heading * RAD)) / (EARTH_RADIUS_M * Math.cos(plane.lat * RAD)) / RAD
  return [plane.lon + dLon, plane.lat + dLat]
}

export function aircraftCollection(items: Aircraft[], receivedAt: number, now: number): FeatureCollection<Point> {
  const elapsed = (now - receivedAt) / 1000
  return {
    type: 'FeatureCollection',
    features: items.map((plane) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: advance(plane, plane.age + elapsed) },
      properties: {
        label: plane.callsign ?? plane.id.toUpperCase(),
        heading: plane.heading ?? 0,
      },
    })),
  }
}

type Bounds = [west: number, south: number, east: number, north: number]

export function covering<T extends { bounds: Bounds }>(layers: T[], [lon, lat]: [number, number]): T | undefined {
  const wrapped = ((((lon + 180) % 360) + 360) % 360) - 180
  return layers.find(({ bounds: [w, s, e, n] }) => wrapped >= w && wrapped <= e && lat >= s && lat <= n)
}

/** Aircraft inside the view. The query brings a wider area. */
export function inView<T extends { lon: number; lat: number }>(
  items: T[],
  view: { west: number; south: number; east: number; north: number },
): T[] {
  return items.filter(({ lon, lat }) => {
    // The view can go past 180° after going around the world.
    const fromWest = (((lon - view.west) % 360) + 360) % 360
    return fromWest <= view.east - view.west && lat >= view.south && lat <= view.north
  })
}

export function distanceNm([lon1, lat1]: [number, number], [lon2, lat2]: [number, number]): number {
  const a =
    Math.sin(((lat2 - lat1) * RAD) / 2) ** 2 +
    Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(((lon2 - lon1) * RAD) / 2) ** 2
  return (2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(a)))) / 1852
}

/** Reads "4.711, -74.072" or "4.711 -74.072". Latitude first, as in Google Maps. */
export function parseCoordinates(text: string): { lat: number; lon: number } | null {
  const match = /^\s*(-?\d+(?:\.\d+)?)\s*°?\s*[,;\s]\s*(-?\d+(?:\.\d+)?)\s*°?\s*$/.exec(text)
  if (!match) return null
  const lat = Number(match[1])
  const lon = Number(match[2])
  return Math.abs(lat) <= 85 && Math.abs(lon) <= 180 ? { lat, lon } : null
}

const STEPS = [30, 10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.002, 0.001, 0.0005, 0.0002, 0.0001]

/** Round values between two coordinates, up to the requested amount. */
export function ticks(from: number, to: number, max: number): { values: number[]; decimals: number; step: number } {
  const span = to - from
  const step = STEPS.findLast((s) => span / s <= max) ?? STEPS[0]!
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)))
  const values: number[] = []
  for (let i = Math.ceil(from / step); i * step <= to; i++) values.push(Number((i * step).toFixed(6)))
  return { values, decimals, step }
}
