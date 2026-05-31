import { MousePointerClick } from 'lucide-react'
import type { FillKind } from '../types/grid'

type GestureIconProps = {
  disabled?: boolean
  kind: FillKind
  label: string
}

function getIconPath(kind: FillKind) {
  switch (kind) {
    case 'top':
      return 'M 7 7 H 41 V 24 H 7 Z'
    case 'right':
      return 'M 24 7 H 41 V 41 H 24 Z'
    case 'bottom':
      return 'M 7 24 H 41 V 41 H 7 Z'
    case 'left':
      return 'M 7 7 H 24 V 41 H 7 Z'
    case 'top-left':
      return 'M 7 7 H 41 L 7 41 Z'
    case 'top-right':
      return 'M 7 7 H 41 V 41 Z'
    case 'bottom-left':
      return 'M 7 7 V 41 H 41 Z'
    case 'bottom-right':
      return 'M 41 7 V 41 H 7 Z'
    default:
      return 'M 7 7 H 41 V 41 H 7 Z'
  }
}

function getArrowPoints(kind: FillKind) {
  switch (kind) {
    case 'top':
      return { end: [24, 12], start: [24, 36] }
    case 'right':
      return { end: [36, 24], start: [12, 24] }
    case 'bottom':
      return { end: [24, 36], start: [24, 12] }
    case 'left':
      return { end: [12, 24], start: [36, 24] }
    case 'top-left':
      return { end: [14, 14], start: [34, 34] }
    case 'top-right':
      return { end: [34, 14], start: [14, 34] }
    case 'bottom-left':
      return { end: [14, 34], start: [34, 14] }
    case 'bottom-right':
      return { end: [34, 34], start: [14, 14] }
    default:
      return null
  }
}

function DirectionArrow({ kind, markerId }: { kind: FillKind; markerId: string }) {
  const points = getArrowPoints(kind)

  if (!points) {
    return null
  }

  const [startX, startY] = points.start
  const [endX, endY] = points.end

  return (
    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4">
      <line markerEnd={`url(#${markerId})`} x1={startX} x2={endX} y1={startY} y2={endY} />
    </g>
  )
}

export function GestureIcon({ disabled = false, kind, label }: GestureIconProps) {
  const markerId = `arrowhead-${kind}`

  return (
    <div
      aria-label={label}
      className={`grid size-12 place-items-center rounded-md border border-neutral-300 bg-white transition ${
        disabled ? 'opacity-35' : 'hover:border-neutral-500'
      }`}
      role="img"
      title={label}
    >
      <div className="relative grid size-9 place-items-center">
        <svg aria-hidden="true" className="absolute inset-0 size-9 text-neutral-950" viewBox="0 0 48 48">
          <defs>
            <marker id={markerId} markerHeight="6" markerWidth="6" orient="auto" refX="5" refY="3">
              <path d="M 0 0 L 6 3 L 0 6 Z" fill="currentColor" />
            </marker>
          </defs>
          <rect fill="none" height="34" rx="3" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" width="34" x="7" y="7" />
          <path d={getIconPath(kind)} fill="currentColor" opacity="0.18" />
          <DirectionArrow kind={kind} markerId={markerId} />
        </svg>
        {kind === 'full' ? <MousePointerClick aria-hidden="true" className="relative size-5 text-neutral-950" strokeWidth={2.4} /> : null}
      </div>
    </div>
  )
}
