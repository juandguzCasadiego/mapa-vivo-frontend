export type SymbolName = 'clouds' | 'aircraft' | 'buildings' | 'groups' | 'settlements' | 'coca'

/** The mark each layer uses on the map, over a piece of ground. */
export function Symbol({ name }: { name: SymbolName }) {
  return (
    <svg className="symbol" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="3" />
      {name === 'clouds' && <path className="cloud" d="M9 22a4.5 4.5 0 0 1 .4-9 6.5 6.5 0 0 1 12.3 1.4A3.9 3.9 0 0 1 22 22z" />}
      {name === 'aircraft' && (
        <path
          className="plane"
          transform="rotate(45 16 16) translate(5.5 5.5) scale(.88)"
          d="M12 1.5c-.9 0-1.5 1.4-1.5 3v4.7L2.5 14v2l8-2.4v4.6L8 20v1.6l4-1.1 4 1.1V20l-2.5-1.8v-4.6l8 2.4v-2l-8-4.8V4.5c0-1.6-.6-3-1.5-3z"
        />
      )}
      {name === 'buildings' && <circle className="building" cx="16" cy="16" r="4.5" />}
      {name === 'groups' && (
        <g className="group">
          <circle cx="12" cy="19" r="3.5" />
          <circle cx="20" cy="20" r="3.5" />
          <circle cx="17" cy="11.5" r="3.5" />
        </g>
      )}
      {name === 'settlements' && <circle className="settlement" cx="16" cy="16" r="7" />}
      {name === 'coca' && (
        <g className="coca">
          <path fill="#ee8fb4" d="M5 6l10-1 2 9-7 5-5-3z" />
          <path fill="#a81c60" d="M15 5l11 2 1 9-10-2z" />
          <path fill="#6b0a3a" d="M10 19l7-5 10 2-3 10-11 1z" />
        </g>
      )}
    </svg>
  )
}
