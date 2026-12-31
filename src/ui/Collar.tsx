import type { Map as MapLibreMap } from 'maplibre-gl'
import { latitude, longitude } from '../lib/format'
import { ticks } from '../lib/geo'
import type { Viewport } from '../map/useViewport'

// Farther out the map is a globe and the border no longer matches a coordinate.
const MIN_ZOOM = 7

/** Sheet frame: longitudes along the top and latitudes on the left. */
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
        {across.values.map((lon) => (
          <span key={lon} style={{ left: map.project([lon, view.north]).x }}>
            {longitude(lon, across.decimals)}
          </span>
        ))}
      </div>
      <div className="collar collar-left" aria-hidden="true">
        {down.values.map((lat) => (
          <span key={lat} style={{ top: map.project([view.west, lat]).y }}>
            {latitude(lat, down.decimals)}
          </span>
        ))}
      </div>
    </>
  )
}
