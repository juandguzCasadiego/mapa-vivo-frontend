import { Popup, type GeoJSONSource, type Map as MapLibreMap, type MapLayerMouseEvent } from 'maplibre-gl'
import { useEffect } from 'react'
import type { CocaData, Municipality } from '../data/coca'
import { cocaLines } from '../lib/format'
import { ASSOCIATIONS_NOTE, associationRows, associationsTable } from './associations'
import { sparkline } from './sparkline'
import { textBox } from './textBox'
import { EMPTY } from './style'
import { POINT_LAYERS } from './usePointLayer'

/** Moves the map just enough for the whole card to fit. */
function reveal(map: MapLibreMap, popup: Popup, tries = 3): void {
  if (!popup.isOpen()) return
  const margin = 12
  const card = popup.getElement().getBoundingClientRect()
  const view = map.getContainer().getBoundingClientRect()
  const right = Math.max(card.right + margin - view.right, 0)
  const bottom = Math.max(card.bottom + margin - view.bottom, 0)
  // If it does not fit, the top corner wins, because it has the name.
  const x = card.left - margin - view.left < right ? card.left - margin - view.left : right
  const y = card.top - margin - view.top < bottom ? card.top - margin - view.top : bottom
  if (Math.abs(x) < 1 && Math.abs(y) < 1) return
  // The card may switch sides during the move, so its place is checked again.
  if (tries > 1) void map.once('moveend', () => reveal(map, popup, tries - 1))
  map.panBy([x, y])
}

/** Paints the municipalities. It disappears up close, because the data says nothing about a house. */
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
        note.className = 'note'
        note.textContent = ASSOCIATIONS_NOTE
        box.lastElementChild?.before(associationsTable(rows), note)
      }
      box.style.maxHeight = `${map.getContainer().clientHeight - 80}px`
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
