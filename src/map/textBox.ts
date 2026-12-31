/** Text card for a point on the map. The first line is the title. */
export function textBox(lines: string[]): HTMLElement {
  const box = document.createElement('div')
  box.className = 'detection'
  lines.forEach((text, index) => {
    const line = document.createElement(index === 0 ? 'strong' : 'p')
    line.textContent = text
    box.append(line)
  })
  return box
}
