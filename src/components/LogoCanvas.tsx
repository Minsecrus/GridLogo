import type { MouseEvent, PointerEvent } from 'react'
import type { CellMap, RenderMode } from '../types/grid'
import { CANVAS_SIZE } from '../lib/constants'
import { getFillPath, parseCellKey } from '../lib/gridGeometry'
import { getRoundedPathGroups } from '../lib/roundedGeometry'

type LogoCanvasProps = {
  cells: CellMap
  gridSize: number
  mode: RenderMode
  onContextMenu: (event: MouseEvent<SVGSVGElement>) => void
  onPointerDown: (event: PointerEvent<SVGSVGElement>) => void
  onPointerLeave: () => void
  onPointerUp: (event: PointerEvent<SVGSVGElement>) => void
}

function renderRawFills(cells: CellMap, gridSize: number) {
  const unit = CANVAS_SIZE / gridSize

  return Object.entries(cells).flatMap(([key, fills]) => {
    const { row, column } = parseCellKey(key)
    const x = column * unit
    const y = row * unit

    return fills.map((fill) => (
      <path key={fill.id} d={getFillPath(fill.kind, x, y, unit)} fill={fill.color} />
    ))
  })
}

function renderRoundedFills(cells: CellMap, gridSize: number) {
  return getRoundedPathGroups(cells, gridSize).map((group) => (
    <g key={group.color}>
      {group.paths.map((path, index) => (
        <path
          key={index}
          d={path}
          fill={group.color}
          stroke={group.color}
          strokeLinejoin="round"
          strokeWidth="1"
        />
      ))}
    </g>
  ))
}

export function LogoCanvas({
  cells,
  gridSize,
  mode,
  onContextMenu,
  onPointerDown,
  onPointerLeave,
  onPointerUp,
}: LogoCanvasProps) {
  const gridUnit = CANVAS_SIZE / gridSize

  return (
    <div className="flex min-h-[520px] items-center justify-center rounded-lg border border-neutral-300 bg-white p-4 md:p-8">
      <svg
        aria-label="GridLogo canvas"
        className="gridlogo-canvas aspect-square w-full max-w-[640px] rounded-md bg-[#f8f7f2] shadow-inner"
        onContextMenu={onContextMenu}
        onPointerDown={onPointerDown}
        onPointerLeave={onPointerLeave}
        onPointerUp={onPointerUp}
        role="img"
        viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
      >
        <defs>
          <pattern id="grid" height={gridUnit} patternUnits="userSpaceOnUse" width={gridUnit}>
            <path d={`M ${gridUnit} 0 H 0 V ${gridUnit}`} fill="none" stroke="#d8d4ca" strokeWidth="2" />
          </pattern>
        </defs>
        <rect fill="#f8f7f2" height={CANVAS_SIZE} width={CANVAS_SIZE} />
        {mode === 'rounded' ? renderRoundedFills(cells, gridSize) : renderRawFills(cells, gridSize)}
        <rect fill="url(#grid)" height={CANVAS_SIZE} pointerEvents="none" width={CANVAS_SIZE} />
      </svg>
    </div>
  )
}
