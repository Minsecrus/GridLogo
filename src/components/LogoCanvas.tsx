import type { MouseEvent, PointerEvent } from 'react'
import type { CellMap, PaintMode, RenderMode } from '../types/grid'
import { CANVAS_SIZE } from '../lib/constants'
import { getFillPath, isCellInGrid, parseCellKey } from '../lib/gridGeometry'
import { getRoundedPathGroups } from '../lib/roundedGeometry'

type LogoCanvasProps = {
  cells: CellMap
  gridSize: number
  mode: RenderMode
  paintMode: PaintMode
  onContextMenu: (event: MouseEvent<SVGSVGElement>) => void
  onPointerDown: (event: PointerEvent<SVGSVGElement>) => void
  onPointerLeave: () => void
  onPointerUp: (event: PointerEvent<SVGSVGElement>) => void
}

function getPaintProps(color: string, paintMode: PaintMode, strokeWidth: number) {
  if (paintMode === 'outline') {
    return {
      fill: 'none',
      stroke: color,
      strokeLinejoin: 'round' as const,
      strokeWidth,
    }
  }

  return {
    fill: color,
  }
}

function renderRawFills(cells: CellMap, gridSize: number, paintMode: PaintMode) {
  const unit = CANVAS_SIZE / gridSize
  const strokeWidth = Math.max(8, unit * 0.1)

  return Object.entries(cells)
    .filter(([key]) => isCellInGrid(key, gridSize))
    .flatMap(([key, fills]) => {
      const { row, column } = parseCellKey(key)
      const x = column * unit
      const y = row * unit

      return fills.map((fill) => (
        <path key={fill.id} d={getFillPath(fill.kind, x, y, unit)} {...getPaintProps(fill.color, paintMode, strokeWidth)} />
      ))
    })
}

function renderRoundedFills(cells: CellMap, gridSize: number, paintMode: PaintMode) {
  const unit = CANVAS_SIZE / gridSize
  const strokeWidth = Math.max(8, unit * 0.1)

  return getRoundedPathGroups(cells, gridSize).map((group) => (
    <g key={group.color}>
      {group.paths.map((path, index) => (
        <path
          key={index}
          d={path}
          {...getPaintProps(group.color, paintMode, strokeWidth)}
        />
      ))}
    </g>
  ))
}

export function LogoCanvas({
  cells,
  gridSize,
  mode,
  paintMode,
  onContextMenu,
  onPointerDown,
  onPointerLeave,
  onPointerUp,
}: LogoCanvasProps) {
  const gridUnit = CANVAS_SIZE / gridSize

  return (
    <div className="canvas-stage">
      <svg
        aria-label="GridLogo canvas"
        className="gridlogo-canvas"
        onContextMenu={onContextMenu}
        onPointerDown={onPointerDown}
        onPointerLeave={onPointerLeave}
        onPointerUp={onPointerUp}
        role="img"
        viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
      >
        <defs>
          <pattern id="grid" height={gridUnit} patternUnits="userSpaceOnUse" width={gridUnit}>
            <path d={`M ${gridUnit} 0 H 0 V ${gridUnit}`} fill="none" stroke="var(--grid-line)" strokeWidth="2" />
          </pattern>
        </defs>
        <rect fill="var(--canvas-fill)" height={CANVAS_SIZE} width={CANVAS_SIZE} />
        {mode === 'rounded' ? renderRoundedFills(cells, gridSize, paintMode) : renderRawFills(cells, gridSize, paintMode)}
        <rect fill="url(#grid)" height={CANVAS_SIZE} pointerEvents="none" width={CANVAS_SIZE} />
      </svg>
    </div>
  )
}
