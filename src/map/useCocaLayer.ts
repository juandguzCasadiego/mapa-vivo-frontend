import { Popup, type GeoJSONSource, type Map as MapLibreMap, type MapLayerMouseEvent } from 'maplibre-gl'
import { useEffect } from 'react'
import type { CocaData, Municipality } from '../data/coca'
import { cocaLines } from '../lib/format'
import { textBox } from './textBox'
import { EMPTY } from './style'
import { POINT_LAYERS } from './usePointLayer'

/** Pinta los municipios. De cerca desaparece, porque el dato no sirve para mirar una casa. */
export function useCocaLayer(map: MapLibreMap | null, data: CocaData | null): void {
  useEffect(() => {
    map?.getSource<GeoJSONSource>('coca')?.setData(data?.municipalities ?? EMPTY)
  }, [map, data])

  useEffect(() => {
    if (!map || !data) return
    const popup = new Popup({ closeButton: true, maxWidth: '280px' })
    const open = (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0]
      if (!feature || map.queryRenderedFeatures(event.point, { layers: [...POINT_LAYERS] }).length > 0) return
      const lines = cocaLines(feature.properties as Municipality, data.summary.ano)
      popup.setLngLat(event.lngLat).setDOMContent(textBox(lines)).addTo(map)
    }
    map.on('click', 'coca', open)
    return () => {
      popup.remove()
      map.off('click', 'coca', open)
    }
  }, [map, data])
}
