import { useState, type FormEvent } from 'react'
import { parseCoordinates } from '../lib/geo'
import type { Department } from '../data/buildings'
import type { Imagery } from '../map/style'

const IMAGERY: { value: Imagery; label: string }[] = [
  { value: 'today', label: 'Hoy' },
  { value: 'recent', label: 'Más reciente' },
  { value: 'archive', label: 'Más nítida' },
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
        <label htmlFor="coordinates">Latitud y longitud</label>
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
          <button type="submit">Ir</button>
        </div>
        {invalid && (
          <small id="coordinates-help" className="problem" role="alert">
            Escribe dos números, por ejemplo 4.7110, -74.0721
          </small>
        )}
      </form>
      <div className="imagery">
        <div className="switch" role="group" aria-label="Imagen del suelo">
          {IMAGERY.map(({ value, label }) => (
            <button key={value} type="button" aria-pressed={imagery === value} onClick={() => onImagery(value)}>
              {label}
            </button>
          ))}
        </div>
        <small>{imageryStatus}</small>
      </div>
      <LayerToggle name="Nubes" {...clouds} />
      <LayerToggle name="Aviones" {...aircraft} />
      <LayerToggle name="Techos solos" {...buildings} />
      {departments.length > 0 && (
        <select
          className="departments"
          aria-label="Ver un departamento"
          value=""
          onChange={(event) => {
            const chosen = departments.find((d) => d.name === event.target.value)
            if (chosen) onDepartment(chosen)
          }}
        >
          <option value="">Ver un departamento</option>
          {departments.map(({ name, count }) => (
            <option key={name} value={name}>
              {`${name} (${count})`}
            </option>
          ))}
        </select>
      )}
      <LayerToggle name="Grupos pequeños" {...groups} />
      <LayerToggle name="Caseríos" {...settlements} />
      <LayerToggle name="Coca por municipio" {...coca} />
    </footer>
  )
}
