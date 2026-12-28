import { useEffect, useRef, useState } from 'react'
import { aircraftSocketUrl, type Aircraft } from './api'

export interface AircraftView {
  lon: number
  lat: number
  radiusNm: number
}

export interface AircraftState {
  items: Aircraft[]
  /** Momento local en que llegó el lote, para calcular el avance de cada avión. */
  receivedAt: number
  error: string | null
}

type Message = { type: 'aircraft'; items: Aircraft[] } | { type: 'error'; message: string }

const EMPTY: AircraftState = { items: [], receivedAt: 0, error: null }
const MAX_RETRY_MS = 30_000

/** Mantiene la conexión abierta mientras haya vista. Con view en null la cierra. */
export function useAircraft(view: AircraftView | null): AircraftState {
  const [state, setState] = useState<AircraftState>(EMPTY)
  const socket = useRef<WebSocket | null>(null)
  const latestView = useRef(view)
  const active = view !== null

  useEffect(() => {
    latestView.current = view
    if (view && socket.current?.readyState === WebSocket.OPEN) socket.current.send(JSON.stringify(view))
  }, [view])

  useEffect(() => {
    if (!active) return
    let closed = false
    let retry: ReturnType<typeof setTimeout> | undefined
    let delay = 1000

    const connect = () => {
      const current = new WebSocket(aircraftSocketUrl())
      socket.current = current
      current.onopen = () => {
        delay = 1000
        current.send(JSON.stringify(latestView.current))
      }
      current.onmessage = (event: MessageEvent<string>) => {
        const message = JSON.parse(event.data) as Message
        if (message.type === 'aircraft') setState({ items: message.items, receivedAt: Date.now(), error: null })
        else setState((previous) => ({ ...previous, error: message.message }))
      }
      current.onclose = () => {
        if (closed) return
        setState((previous) => ({ ...previous, error: 'Conexión perdida. Reintentando.' }))
        retry = setTimeout(connect, delay)
        delay = Math.min(delay * 2, MAX_RETRY_MS)
      }
    }
    connect()

    return () => {
      closed = true
      clearTimeout(retry)
      socket.current?.close()
      socket.current = null
      setState(EMPTY)
    }
  }, [active])

  return state
}
