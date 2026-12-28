import type { Cell, CellSize, Scene } from '../data/api'
import { ago, latitude, longDate, longitude, satelliteName } from '../lib/format'

interface Props {
  cell: Cell | null
  scene: Scene | null
  size: CellSize
  loading: boolean
  error: string | null
  now: number
  onSize: (size: CellSize) => void
  onClose: () => void
}

const SIZES: { value: CellSize; label: string }[] = [
  { value: 100, label: '1 hectárea' },
  { value: 50, label: '50 × 50 m' },
  { value: 10, label: '100 m²' },
]

function Imagery({ scene, now }: { scene: Scene | null; now: number }) {
  if (!scene) return <p>No hay imágenes despejadas de este punto en los últimos seis meses.</p>
  return (
    <>
      <p className="captured">
        Último paso del satélite {ago(scene.capturedAt, now)}
        <span>{longDate(scene.capturedAt)}</span>
      </p>
      <dl>
        <dt>Satélite</dt>
        <dd>{satelliteName(scene.satellite)}</dd>
        <dt>Nubes en toda la escena</dt>
        <dd>{Math.round(scene.cloudCover)} %</dd>
      </dl>
    </>
  )
}

export function CellPanel({ cell, scene, size, loading, error, now, onSize, onClose }: Props) {
  return (
    <section className="cell-panel" aria-label="Celda seleccionada" aria-busy={loading}>
      <header>
        <h2>{cell?.id ?? 'Buscando celda'}</h2>
        <button type="button" className="close" onClick={onClose} aria-label="Cerrar">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
        </button>
      </header>
      <div className="switch" role="group" aria-label="Tamaño de la celda">
        {SIZES.map(({ value, label }) => (
          <button key={value} type="button" aria-pressed={size === value} onClick={() => onSize(value)}>
            {label}
          </button>
        ))}
      </div>
      {error && <p className="problem" role="alert">{error}</p>}
      {loading && !error && <p>Buscando la última imagen de este punto.</p>}
      {!loading && !error && cell && (
        <>
          <Imagery scene={scene} now={now} />
          <dl>
            <dt>Lado</dt>
            <dd>{cell.size} m</dd>
            <dt>Centro</dt>
            <dd>
              {latitude(cell.center[1])}
              <br />
              {longitude(cell.center[0])}
            </dd>
          </dl>
        </>
      )}
    </section>
  )
}
