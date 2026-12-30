import { AttributionControl, GeolocateControl, Map as MapLibreMap, NavigationControl, ScaleControl, setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { latestDailyDate } from '../lib/daily'
import { baseStyle, planeIcon } from './style'

setWorkerUrl(workerUrl)

// remove() borra el hash. Se guarda para no perder el enlace si React monta dos veces.
const initialHash = window.location.hash

/** Crea el mapa una vez. Devuelve null hasta que el estilo está listo. */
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
        // El norte queda siempre arriba para que las coordenadas del borde sean correctas.
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        hash: true,
        attributionControl: false,
      })
    } catch {
      // Se avisa después del montaje, cuando el estado ya se puede cambiar.
      if (!failed.current) queueMicrotask(() => setError('Este navegador no puede mostrar el mapa porque no tiene WebGL activo.'))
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
    // En pantallas angostas los créditos taparían medio mapa. Quedan detrás del botón "i".
    // MapLibre los abre al cargar las fuentes, así que se recogen después.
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
