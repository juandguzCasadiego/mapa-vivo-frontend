import type { Map as MapLibreMap } from 'maplibre-gl'
import { latitude, longitude } from '../lib/format'
import { ticks } from '../lib/geo'
import type { Viewport } from '../map/useViewport'

// Farther out the map is a globe and the border no longer matches a coordinate.
const MIN_ZOOM = 7

interface Segment {
  value: number
  /** Position of the coordinate and length up to the next one, in pixels. */
  start: number
  length: number
  dark: boolean
}

/** Stretches of the border between round coordinates. Each one keeps its color while the map moves. */
function segments(values: number[], step: number, project: (value: number) => number): Segment[] {
  const first = values[0]
  if (first === undefined) return []
  return [first - step, ...values].map((value) => {
    const [a, b] = [project(value), project(value + step)]
    return { value, start: Math.min(a, b), length: Math.abs(b - a), dark: Math.round(value / step) % 2 === 0 }
  })
}

/** Border of the sheet, as in a nautical chart: longitudes along the top and latitudes on the left. */
export function Collar({ map, view }: { map: MapLibreMap | null; view: Viewport | null }) {
  if (!map || !view || view.zoom < MIN_ZOOM) {
    return (
      <>
        <div className="collar collar-top" />
        <div className="collar collar-left" />
      </>
    )
  }
  const { clientWidth, clientHeight } = map.getContainer()
  const across = ticks(view.west, view.east, Math.max(2, Math.floor(clientWidth / 130)))
  const down = ticks(view.south, view.north, Math.max(2, Math.floor(clientHeight / 110)))
  return (
    <>
      <div className="collar collar-top" aria-hidden="true">
        {segments(across.values, across.step, (lon) => map.project([lon, view.north]).x).map(({ value, start, length, dark }) => (
          <span key={value} data-dark={dark} style={{ left: start, width: length }}>
            {longitude(value, across.decimals)}
          </span>
        ))}
      </div>
      <div className="collar collar-left" aria-hidden="true">
        {segments(down.values, down.step, (lat) => map.project([view.west, lat]).y).map(({ value, start, length, dark }) => (
          <span key={value} data-dark={dark} style={{ top: start, height: length }}>
            {latitude(value, down.decimals)}
          </span>
        ))}
      </div>
    </>
  )
}
