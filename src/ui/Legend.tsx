import { useState, type FormEvent, type ReactNode, type RefObject } from 'react'
import { parseCoordinates } from '../lib/geo'
import type { Department } from '../data/buildings'
import { COCA_CLASSES, type Imagery } from '../map/style'
import { Symbol, type SymbolName } from './Symbol'

const IMAGERY: { value: Imagery; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'recent', label: 'Most recent' },
  { value: 'archive', label: 'Sharpest' },
]

interface Toggle {
  on: boolean
  status: string
  problem: boolean
  onChange: (on: boolean) => void
}

interface Props {
  credits: RefObject<HTMLDivElement | null>
  imagery: Imagery
  onImagery: (imagery: Imagery) => void
  imageryStatus: string
  clouds: Toggle
  aircraft: Toggle
  buildings: Toggle
  groups: Toggle
  settlements: Toggle
  coca: Toggle
  departments: Department[]
  onDepartment: (department: Department) => void
  onGoTo: (lon: number, lat: number) => void
}

function Layer({ name, symbol, on, status, problem, onChange, children }: Toggle & { name: string; symbol: SymbolName; children?: ReactNode }) {
  return (
    <li className="layer" data-on={on}>
      <label>
        <Symbol name={symbol} />
        <span className="layer-text">
          <strong>{name}</strong>
          <small className={problem ? 'problem' : undefined}>{status}</small>
        </span>
        <input type="checkbox" role="switch" checked={on} onChange={(event) => onChange(event.target.checked)} />
      </label>
      {children}
    </li>
  )
}

/** Hectares behind each color, from least to most. */
function CocaScale() {
  return (
    <div className="scale" role="img" aria-label="Color scale, from under 100 hectares to over 10,000">
      {COCA_CLASSES.map(({ from, color }) => (
        <span key={from}>
          <i style={{ background: color }} />
          {from === 0 ? '<100' : from >= 1000 ? `${from / 1000}k` : from}
        </span>
      ))}
    </div>
  )
}

export function Legend({ credits, imagery, onImagery, imageryStatus, clouds, aircraft, buildings, groups, settlements, coca, departments, onDepartment, onGoTo }: Props) {
  const [text, setText] = useState('')
  const [invalid, setInvalid] = useState(false)
  // Only matters on narrow screens, where the layers fold away.
  const [open, setOpen] = useState(false)
  const active = [clouds, aircraft, buildings, groups, settlements, coca].filter(({ on }) => on).length

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const point = parseCoordinates(text)
    setInvalid(!point)
    if (point) onGoTo(point.lon, point.lat)
  }

  return (
    <aside className="legend" data-open={open} aria-label="Map legend">
      <header>
        <h1>Mapa Vivo</h1>
        <button type="button" className="fold" aria-expanded={open} aria-controls="layers" onClick={() => setOpen(!open)}>
          {open ? 'Hide layers' : `Layers (${active})`}
        </button>
      </header>
      <form onSubmit={submit} noValidate>
        <label htmlFor="coordinates">Latitude and longitude</label>
        <div className="field">
          <input
            id="coordinates"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="4.7110, -74.0721"
            autoComplete="off"
            aria-invalid={invalid}
            aria-describedby={invalid ? 'coordinates-help' : undefined}
          />
          <button type="submit">Go</button>
        </div>
        {invalid && (
          <small id="coordinates-help" className="problem" role="alert">
            Type two numbers, for example 4.7110, -74.0721
          </small>
        )}
      </form>
      <section className="imagery">
        <h2>Ground image</h2>
        <div className="switch" role="group" aria-label="Ground image">
          {IMAGERY.map(({ value, label }) => (
            <button key={value} type="button" aria-pressed={imagery === value} onClick={() => onImagery(value)}>
              {label}
            </button>
          ))}
        </div>
        <small>{imageryStatus}</small>
      </section>
      <div className="layers" id="layers">
        <h2>Live, worldwide</h2>
        <ul>
          <Layer name="Clouds" symbol="clouds" {...clouds} />
          <Layer name="Aircraft" symbol="aircraft" {...aircraft} />
        </ul>
        <h2>Colombia</h2>
        <ul>
          <Layer name="Isolated roofs" symbol="buildings" {...buildings}>
            {departments.length > 0 && (
              <select
                className="departments"
                aria-label="Go to a department"
                value=""
                onChange={(event) => {
                  const chosen = departments.find((d) => d.name === event.target.value)
                  if (chosen) onDepartment(chosen)
                }}
              >
                <option value="">Go to a department</option>
                {departments.map(({ name, count }) => (
                  <option key={name} value={name}>
                    {`${name} (${count.toLocaleString('en-US')})`}
                  </option>
                ))}
              </select>
            )}
          </Layer>
          <Layer name="Small groups" symbol="groups" {...groups} />
          <Layer name="Settlements" symbol="settlements" {...settlements} />
          <Layer name="Coca by municipality" symbol="coca" {...coca}>
            {coca.on && <CocaScale />}
          </Layer>
        </ul>
      </div>
      <div className="credits" ref={credits} />
    </aside>
  )
}
