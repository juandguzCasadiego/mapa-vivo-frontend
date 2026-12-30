/** Ficha de texto para un punto del mapa. La primera línea va de título. */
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
