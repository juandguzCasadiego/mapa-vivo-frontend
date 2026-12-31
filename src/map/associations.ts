import type { Associations } from '../data/coca'

const number = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: value < 10 ? 1 : 0 })

const FACTORS: Record<string, { label: string; write: (value: number) => string }> = {
  via: { label: 'To a national road', write: (v) => `${number(v)} km` },
  area: { label: 'Size', write: (v) => `${number(v)} km²` },
  homicidios: { label: 'Homicides per 1,000 people aged 5 to 16', write: number },
  mar: { label: 'To the sea', write: (v) => `${number(v)} km` },
  cultivos: { label: 'Legal crops per km²', write: (v) => `${number(v)} ha` },
  pobreza: { label: 'Extreme poverty', write: (v) => `${Math.round(v * 100)}%` },
}

export const ASSOCIATIONS_NOTE = 'Typical values in Colombia with and without coca. They go together, but do not prove a cause.'

/** Factor, value here, typical with coca and typical without. */
export function associationRows({ factores, municipios }: Associations, code: string): string[][] {
  const here = municipios[code]
  if (!here) return []
  return factores.flatMap(({ clave, con_coca, sin_coca }, i) => {
    const factor = FACTORS[clave]
    const value = here[i]
    if (!factor) return []
    return [[factor.label, value == null ? 'No data' : factor.write(value), factor.write(con_coca), factor.write(sin_coca)]]
  })
}

export function associationsTable(rows: string[][]): HTMLElement {
  const table = document.createElement('table')
  table.className = 'associations'
  const add = (section: HTMLTableSectionElement, cells: string[]) => {
    const row = section.insertRow()
    cells.forEach((text, i) => {
      const top = section === table.tHead
      const cell = document.createElement(i === 0 || top ? 'th' : 'td')
      if (i === 0 || top) cell.setAttribute('scope', top ? 'col' : 'row')
      cell.textContent = text
      row.append(cell)
    })
  }
  add(table.createTHead(), ['Associations', 'Here', 'With coca', 'Without'])
  const body = table.createTBody()
  for (const row of rows) add(body, row)
  return table
}
