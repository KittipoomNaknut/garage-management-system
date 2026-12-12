// Original line-art marks drawn for this app (no third-party artwork).

const SPOKES = [0, 1, 2, 3, 4].map(i => {
  const a = (-90 + i * 72) * Math.PI / 180
  return [12 + 3.6 * Math.cos(a), 12 + 3.6 * Math.sin(a), 12 + 8.6 * Math.cos(a), 12 + 8.6 * Math.sin(a)]
})

/** Five-spoke rim — the app mark */
export function RimMark({ size = 20, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="2.4" fill="currentColor" />
      {SPOKES.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      ))}
    </svg>
  )
}

/** Side-profile sedan, single stroke — empty states and the mobile header */
export function CarProfile({ className = '', strokeWidth = 2 }) {
  return (
    <svg viewBox="0 0 320 100" fill="none" aria-hidden="true" className={className}
         stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round">
      {/* body */}
      <path d="M14 74 L12 62 Q13 56 22 54 L96 47 L136 24 Q140 22 146 22 L204 22 Q210 22 214 26 L250 44
               L290 48 Q302 50 304 58 L306 72 L268 74 A24 24 0 0 0 220 74 L104 74 A24 24 0 0 0 56 74 Z" />
      {/* glasshouse + B-pillar */}
      <path d="M104 47 L139 29 L200 28 L236 46 Z" />
      <path d="M172 28 L172 70" />
      {/* wheels */}
      <circle cx="80" cy="74" r="17" />
      <circle cx="80" cy="74" r="5" />
      <circle cx="244" cy="74" r="17" />
      <circle cx="244" cy="74" r="5" />
      {/* ground */}
      <path d="M2 92 H318" strokeDasharray="2 6" strokeOpacity="0.5" />
    </svg>
  )
}

/** Thin checker strip — used sparingly (pickup-ready, sidebar edge) */
export function CheckerStrip({ className = '' }) {
  return (
    <div aria-hidden="true" className={`h-1.5 ${className}`}
         style={{ backgroundImage: 'conic-gradient(currentColor 25%, transparent 0 50%, currentColor 0 75%, transparent 0)', backgroundSize: '6px 6px' }} />
  )
}
