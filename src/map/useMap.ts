import { AttributionControl, GeolocateControl, Map as MapLibreMap, NavigationControl, ScaleControl, setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { latestDailyDate } from '../lib/daily'
import { baseStyle, planeIcon } from './style'

setWorkerUrl(workerUrl)

// remove() clears the hash. It is saved so the link survives when React mounts twice.
const initialHash = window.location.hash

/** Creates the map once. Returns null until the style is ready. */
export function useMap(container: RefObject<HTMLDivElement | null>): { map: MapLibreMap | null; error: string | null } {
  const [map, setMap] = useState<MapLibreMap | null>(null)
  const [error, setError] = useState<string | null>(null)
  const failed = useRef(false)

  useEffect(() => {
    let instance: MapLibreMap
    if (!window.location.hash && initialHash) window.history.replaceState(null, '', initialHash)
    try {
      instance = new MapLibreMap({
        container: container.current!,
        style: baseStyle(latestDailyDate(-60, Date.now())),
        center: [-60, 12],
        zoom: 2.5,
        maxZoom: 20,
        // North always stays up so the border coordinates are right.
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        hash: true,
        attributionControl: false,
      })
    } catch {
      // Reported after mounting, when the state can already change.
      if (!failed.current) queueMicrotask(() => setError('This browser cannot show the map because WebGL is not enabled.'))
      failed.current = true
      return
    }
    instance.touchZoomRotate.disableRotation()
    instance.keyboard.disableRotation()
    instance.addControl(new NavigationControl({ showCompass: false }), 'top-left')
    instance.addControl(new GeolocateControl({ positionOptions: { enableHighAccuracy: true } }), 'top-left')
    instance.addControl(new ScaleControl({ maxWidth: 140 }), 'bottom-left')
    instance.addControl(new AttributionControl({ compact: true }), 'bottom-right')
    instance.on('style.load', () => {
      instance.addImage('plane', planeIcon(), { pixelRatio: 2 })
      setMap(instance)
    })
    // On narrow screens the credits would cover half the map. They stay behind the "i" button.
    // MapLibre opens them when the sources load, so they are collapsed afterwards.
    void instance.once('load', () => {
      if (window.innerWidth > 720) return
      const credits = instance.getContainer().querySelector('.maplibregl-ctrl-attrib')
      credits?.classList.remove('maplibregl-compact-show')
      credits?.removeAttribute('open')
    })
    return () => {
      setMap(null)
      instance.remove()
    }
  }, [container])

  return { map, error }
}
