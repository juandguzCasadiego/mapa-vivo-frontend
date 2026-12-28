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
