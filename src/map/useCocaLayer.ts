import { Popup, type GeoJSONSource, type Map as MapLibreMap, type MapLayerMouseEvent } from 'maplibre-gl'
import { useEffect } from 'react'
import type { CocaData, Municipality } from '../data/coca'
import { cocaLines } from '../lib/format'
import { ASSOCIATIONS_NOTE, associationRows, associationsTable } from './associations'
import { sparkline } from './sparkline'
import { textBox } from './textBox'
import { EMPTY } from './style'
import { POINT_LAYERS } from './usePointLayer'

/** Corre el mapa lo justo para que la ficha quepa entera. */
function reveal(map: MapLibreMap, popup: Popup): void {
  const margin = 12
  const card = popup.getElement().getBoundingClientRect()
  const view = map.getContainer().getBoundingClientRect()
  const right = Math.max(card.right + margin - view.right, 0)
  const bottom = Math.max(card.bottom + margin - view.bottom, 0)
  // Si no cabe, manda la esquina de arriba, donde está el nombre.
  const x = card.left - margin - view.left < right ? card.left - margin - view.left : right
  const y = card.top - margin - view.top < bottom ? card.top - margin - view.top : bottom
  if (x !== 0 || y !== 0) map.panBy([x, y])
}

/** Pinta los municipios. De cerca desaparece, porque el dato no sirve para mirar una casa. */
export function useCocaLayer(map: MapLibreMap | null, data: CocaData | null): void {
  useEffect(() => {
    map?.getSource<GeoJSONSource>('coca')?.setData(data?.municipalities ?? EMPTY)
  }, [map, data])

  useEffect(() => {
    if (!map || !data) return
    const popup = new Popup({ closeButton: true, maxWidth: '320px' })
    const open = (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0]
      if (!feature || map.queryRenderedFeatures(event.point, { layers: [...POINT_LAYERS] }).length > 0) return
      const municipality = feature.properties as Municipality
      const trend = data.trends.municipios[municipality.codigo]
      const box = textBox(cocaLines(municipality, data.summary.ano, trend))
      if (trend) {
        const from = data.trends.resumen.desde
        const label = `Hectares of coca in ${municipality.municipio} from ${from} to ${data.trends.resumen.ano}`
        box.children[1]?.after(sparkline(trend.serie, from, label))
      }
      const rows = data.associations ? associationRows(data.associations, municipality.codigo) : []
      if (rows.length > 0) {
        const note = document.createElement('p')
        note.textContent = ASSOCIATIONS_NOTE
        box.lastElementChild?.before(associationsTable(rows), note)
      }
      popup.setLngLat(event.lngLat).setDOMContent(box).addTo(map)
      reveal(map, popup)
    }
    map.on('click', 'coca', open)
    return () => {
      popup.remove()
      map.off('click', 'coca', open)
    }
  }, [map, data])
}
