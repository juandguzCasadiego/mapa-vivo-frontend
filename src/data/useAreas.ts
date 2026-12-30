import { useEffect, useMemo, useRef, useState } from 'react'

/** Descarga zonas completas a medida que entran en la vista. `wanted` lleva las claves separadas por espacios. */
export function useAreas<T>(wanted: string, load: (key: string) => Promise<T[]>): { features: T[]; complete: boolean } {
  const requested = useRef(new Set<string>())
  const [loaded, setLoaded] = useState<ReadonlyMap<string, T[]>>(new Map())

  useEffect(() => {
    if (!wanted) return
    for (const key of wanted.split(' ')) {
      if (requested.current.has(key)) continue
      requested.current.add(key)
      load(key)
        .then((features) => setLoaded((before) => new Map(before).set(key, features)))
        // Si una zona falla, se vuelve a pedir al mover el mapa.
        .catch(() => requested.current.delete(key))
    }
  }, [wanted, load])

  return useMemo(() => {
    const keys = wanted ? wanted.split(' ') : []
    return { features: keys.flatMap((key) => loaded.get(key) ?? []), complete: keys.every((key) => loaded.has(key)) }
  }, [wanted, loaded])
}
