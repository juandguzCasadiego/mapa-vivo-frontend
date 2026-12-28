import { useState, type FormEvent } from 'react'
import { parseCoordinates } from '../lib/geo'

interface Toggle {
  on: boolean
  status: string
  problem: boolean
  onChange: (on: boolean) => void
}

interface Props {
  recent: boolean
  onRecent: (recent: boolean) => void
  imageryStatus: string
  clouds: Toggle
  aircraft: Toggle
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

export function Legend({ recent, onRecent, imageryStatus, clouds, aircraft, onGoTo }: Props) {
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
          <button type="button" aria-pressed={recent} onClick={() => onRecent(true)}>
            Más reciente
          </button>
          <button type="button" aria-pressed={!recent} onClick={() => onRecent(false)}>
            Más nítida
          </button>
        </div>
        <small>{imageryStatus}</small>
      </div>
      <LayerToggle name="Nubes" {...clouds} />
      <LayerToggle name="Aviones" {...aircraft} />
    </footer>
  )
}
