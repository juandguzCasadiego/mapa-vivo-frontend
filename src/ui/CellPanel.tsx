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
  { value: 100, label: '1 hectare' },
  { value: 50, label: '50 × 50 m' },
  { value: 10, label: '100 m²' },
]

function Imagery({ scene, now }: { scene: Scene | null; now: number }) {
  if (!scene) return <p>There are no clear images of this point in the last six months.</p>
  return (
    <>
      <p className="captured">
        Last satellite pass {ago(scene.capturedAt, now)}
        <span>{longDate(scene.capturedAt)}</span>
      </p>
      <dl>
        <dt>Satellite</dt>
        <dd>{satelliteName(scene.satellite)}</dd>
        <dt>Clouds in the whole scene</dt>
        <dd>{Math.round(scene.cloudCover)}%</dd>
      </dl>
    </>
  )
}

export function CellPanel({ cell, scene, size, loading, error, now, onSize, onClose }: Props) {
  return (
    <section className="cell-panel" aria-label="Selected cell" aria-busy={loading}>
      <header>
        <h2>{cell?.id ?? 'Finding cell'}</h2>
        <button type="button" className="close" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
        </button>
      </header>
      <div className="switch" role="group" aria-label="Cell size">
        {SIZES.map(({ value, label }) => (
          <button key={value} type="button" aria-pressed={size === value} onClick={() => onSize(value)}>
            {label}
          </button>
        ))}
      </div>
      {error && <p className="problem" role="alert">{error}</p>}
      {loading && !error && <p>Finding the latest image of this point.</p>}
      {!loading && !error && cell && (
        <>
          <Imagery scene={scene} now={now} />
          <dl>
            <dt>Side</dt>
            <dd>{cell.size} m</dd>
            <dt>Center</dt>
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
