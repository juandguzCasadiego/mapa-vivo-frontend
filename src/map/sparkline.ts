const WIDTH = 240
const HEIGHT = 56
const SVG = 'http://www.w3.org/2000/svg'

/** Points of the line, with zero at the base. */
export function linePoints(values: number[]): string {
  const top = Math.max(...values, 1)
  return values
    .map((value, i) => `${((i / (values.length - 1)) * WIDTH).toFixed(1)},${(HEIGHT - (value / top) * (HEIGHT - 4) - 1).toFixed(1)}`)
    .join(' ')
}

/** Small line with the history of a municipality and its first and last years. */
export function sparkline(values: number[], from: number, label: string): HTMLElement {
  const figure = document.createElement('figure')
  figure.className = 'sparkline'
  const svg = document.createElementNS(SVG, 'svg')
  svg.setAttribute('viewBox', `-2 0 ${WIDTH + 4} ${HEIGHT}`)
  svg.setAttribute('role', 'img')
  svg.setAttribute('aria-label', label)
  const line = document.createElementNS(SVG, 'polyline')
  line.setAttribute('points', linePoints(values))
  svg.append(line)
  const years = document.createElement('figcaption')
  for (const year of [from, from + values.length - 1]) {
    const text = document.createElement('span')
    text.textContent = String(year)
    years.append(text)
  }
  figure.append(svg, years)
  return figure
}
