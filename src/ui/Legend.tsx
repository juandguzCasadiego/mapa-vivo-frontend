import { useState, type FormEvent } from 'react'
import { parseCoordinates } from '../lib/geo'
import type { Department } from '../data/buildings'
import type { Imagery } from '../map/style'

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

function LayerToggle({ name, on, status, problem, onChange }: Toggle & { name: string }) {
  return (
    <label className="layer">
      <input type="checkbox" checked={on} onChange={(event) => onChange(event.target.checked)} />
      <span>
        <strong>{name}</strong>
        <small className={problem ? 'problem' : undefined}>{status}</small>
      </span>
    </label>
  )
}

export function Legend({ imagery, onImagery, imageryStatus, clouds, aircraft, buildings, groups, settlements, coca, departments, onDepartment, onGoTo }: Props) {
  const [text, setText] = useState('')
  const [invalid, setInvalid] = useState(false)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const point = parseCoordinates(text)
    setInvalid(!point)
    if (point) onGoTo(point.lon, point.lat)
  }

  return (
    <footer className="legend">
      <h1>Mapa Vivo</h1>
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
      <div className="imagery">
        <div className="switch" role="group" aria-label="Ground imagery">
          {IMAGERY.map(({ value, label }) => (
            <button key={value} type="button" aria-pressed={imagery === value} onClick={() => onImagery(value)}>
              {label}
            </button>
          ))}
        </div>
        <small>{imageryStatus}</small>
      </div>
      <LayerToggle name="Clouds" {...clouds} />
      <LayerToggle name="Aircraft" {...aircraft} />
      <LayerToggle name="Isolated roofs" {...buildings} />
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
              {`${name} (${count})`}
            </option>
          ))}
        </select>
      )}
      <LayerToggle name="Small groups" {...groups} />
      <LayerToggle name="Settlements" {...settlements} />
      <LayerToggle name="Coca by municipality" {...coca} />
    </footer>
  )
}
