import { useEffect, useState } from 'react'
import { fetchCell, type Cell, type CellSize, type Scene } from './api'

export interface Selection {
  lon: number
  lat: number
}

interface Result {
  key: string
  cell: Cell | null
  scene: Scene | null
  error: string | null
}

const NONE: Result = { key: '', cell: null, scene: null, error: null }

export function useCell(selection: Selection | null, size: CellSize) {
  const [result, setResult] = useState<Result>(NONE)
  const key = selection ? `${selection.lon},${selection.lat},${size}` : ''

  useEffect(() => {
    if (!selection) return
    const controller = new AbortController()
    fetchCell(selection.lon, selection.lat, size, controller.signal)
      .then(({ cell, scene }) => setResult({ key, cell, scene, error: null }))
      .catch((reason: Error) => {
        if (!controller.signal.aborted) setResult({ key, cell: null, scene: null, error: reason.message })
      })
    return () => controller.abort()
  }, [selection, size, key])

  // A result from another selection is not shown while the new one arrives.
  const current = key !== '' && result.key === key ? result : NONE
  return { cell: current.cell, scene: current.scene, error: current.error, loading: key !== '' && current === NONE }
}
