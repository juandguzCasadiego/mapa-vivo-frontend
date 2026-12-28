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
  { value: 10, label: '100 m²' },
]

function Imagery({ scene, now }: { scene: Scene | null; now: number }) {
  if (!scene) return <p>No hay imágenes despejadas de este punto en los últimos seis meses.</p>
  return (
    <>
      <p className="captured">
        Última pasada {ago(scene.capturedAt, now)}
        <span>{longDate(scene.capturedAt)}</span>
      </p>
      <dl>
        <dt>Satélite</dt>
        <dd>{satelliteName(scene.satellite)}</dd>
        <dt>Nubes en la imagen</dt>
        <dd>{Math.round(scene.cloudCover)} %</dd>
      </dl>
    </>
  )
}
