import { Popup, type GeoJSONSource, type Map as MapLibreMap, type MapLayerMouseEvent } from 'maplibre-gl'
import { useEffect } from 'react'
import type { Detections } from '../data/useDetections'
import { EMPTY } from './style'

/** Capas de puntos que abren su propia ficha al hacer clic. */
export const POINT_LAYERS = ['settlements', 'groups', 'buildings'] as const

export function usePointLayer<T extends object>(
  map: MapLibreMap | null,
  id: (typeof POINT_LAYERS)[number],
  data: Detections<T> | null,
  describe: (properties: T) => string[],
): void {
  useEffect(() => {
    map?.getSource<GeoJSONSource>(id)?.setData(data ?? EMPTY)
  }, [map, id, data])

  const visible = data !== null
  useEffect(() => {
    if (!map || !visible) return
    const popup = new Popup({ closeButton: true, maxWidth: '260px' })
    const open = (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0]
      if (feature?.geometry.type !== 'Point') return
      const box = document.createElement('div')
      box.className = 'detection'
      describe(feature.properties as T).forEach((text, index) => {
        const line = document.createElement(index === 0 ? 'strong' : 'p')
        line.textContent = text
        box.append(line)
      })
      popup.setLngLat(feature.geometry.coordinates as [number, number]).setDOMContent(box).addTo(map)
    }
    const point = () => (map.getCanvas().style.cursor = 'pointer')
    const reset = () => (map.getCanvas().style.cursor = '')
    map.on('click', id, open)
    map.on('mouseenter', id, point)
    map.on('mouseleave', id, reset)
    return () => {
      popup.remove()
      reset()
      map.off('click', id, open)
      map.off('mouseenter', id, point)
      map.off('mouseleave', id, reset)
    }
  }, [map, id, visible, describe])
}
