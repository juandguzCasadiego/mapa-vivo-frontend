import { Popup, type GeoJSONSource, type Map as MapLibreMap, type MapLayerMouseEvent } from 'maplibre-gl'
import { useEffect } from 'react'
import type { Settlement, SettlementFeature } from '../data/useSettlements'
import { settlementLines } from '../lib/format'

export function useSettlementLayer(map: MapLibreMap | null, features: SettlementFeature[]): void {
  useEffect(() => {
    map?.getSource<GeoJSONSource>('settlements')?.setData({ type: 'FeatureCollection', features })
  }, [map, features])

  const visible = features.length > 0
  useEffect(() => {
    if (!map || !visible) return
    const popup = new Popup({ closeButton: true, maxWidth: '260px' })
    const open = (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0]
      if (feature?.geometry.type !== 'Point') return
      const box = document.createElement('div')
      box.className = 'settlement'
      settlementLines(feature.properties as Settlement).forEach((text, index) => {
        const line = document.createElement(index === 0 ? 'strong' : 'p')
        line.textContent = text
        box.append(line)
      })
      popup.setLngLat(feature.geometry.coordinates as [number, number]).setDOMContent(box).addTo(map)
    }
    const point = () => (map.getCanvas().style.cursor = 'pointer')
    const reset = () => (map.getCanvas().style.cursor = '')
    map.on('click', 'settlements', open)
    map.on('mouseenter', 'settlements', point)
    map.on('mouseleave', 'settlements', reset)
    return () => {
      popup.remove()
      reset()
      map.off('click', 'settlements', open)
      map.off('mouseenter', 'settlements', point)
      map.off('mouseleave', 'settlements', reset)
    }
  }, [map, visible])
}
