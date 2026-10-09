import type { FillKind, PointerStart, RenderMode } from '../types/grid'
import { CANVAS_SIZE } from './constants'

export function cellKey(row: number, column: number) {
  return `${row}:${column}`
}

export function parseCellKey(key: string) {
  const [row, column] = key.split(':').map(Number)
  return { row, column }
}

export function isCellInGrid(key: string, gridSize: number) {
  const { row, column } = parseCellKey(key)

  return (
    Number.isInteger(row) &&
    Number.isInteger(column) &&
    row >= 0 &&
    column >= 0 &&
    row < gridSize &&
    column < gridSize
  )
}

export function detectFillKind(start: PointerStart, x: number, y: number, mode: RenderMode): FillKind {
  const dx = x - start.x
  const dy = y - start.y
  const distance = Math.hypot(dx, dy)

  if (distance < 12) {
    return 'full'
  }

  if (mode === 'rounded') {
    if (Math.abs(dx) > Math.abs(dy)) {
      return dx > 0 ? 'right' : 'left'
    }

    return dy > 0 ? 'bottom' : 'top'
  }

  const angle = Math.atan2(dy, dx)
  const octant = Math.round(angle / (Math.PI / 4))

  switch (octant) {
    case -3:
      return 'top-left'
    case -2:
      return 'top'
    case -1:
      return 'top-right'
    case 0:
      return 'right'
    case 1:
      return 'bottom-right'
    case 2:
      return 'bottom'
    case 3:
      return 'bottom-left'
    default:
      return 'left'
  }
}

export function getCellFromPoint(clientX: number, clientY: number, rect: DOMRect, gridSize: number) {
  const x = ((clientX - rect.left) / rect.width) * CANVAS_SIZE
  const y = ((clientY - rect.top) / rect.height) * CANVAS_SIZE
  const unit = CANVAS_SIZE / gridSize
  const column = Math.max(0, Math.min(gridSize - 1, Math.floor(x / unit)))
  const row = Math.max(0, Math.min(gridSize - 1, Math.floor(y / unit)))

  return { row, column, key: cellKey(row, column) }
}

export function getFillPath(kind: FillKind, x: number, y: number, unit: number) {
  const half = unit / 2
  const right = x + unit
  const bottom = y + unit
  const midX = x + half
  const midY = y + half

  switch (kind) {
    case 'top':
      return `M ${x} ${y} H ${right} V ${midY} H ${x} Z`
    case 'right':
      return `M ${midX} ${y} H ${right} V ${bottom} H ${midX} Z`
    case 'bottom':
      return `M ${x} ${midY} H ${right} V ${bottom} H ${x} Z`
    case 'left':
      return `M ${x} ${y} H ${midX} V ${bottom} H ${x} Z`
    case 'top-left':
      return `M ${x} ${y} H ${right} L ${x} ${bottom} Z`
    case 'top-right':
      return `M ${x} ${y} H ${right} V ${bottom} Z`
    case 'bottom-left':
      return `M ${x} ${y} V ${bottom} H ${right} Z`
    case 'bottom-right':
      return `M ${right} ${y} V ${bottom} H ${x} Z`
    default:
      return `M ${x} ${y} H ${right} V ${bottom} H ${x} Z`
  }
}

export function getRoundedRect(kind: FillKind, x: number, y: number, unit: number) {
  const half = unit / 2

  switch (kind) {
    case 'top':
      return { x, y, width: unit, height: half }
    case 'right':
      return { x: x + half, y, width: half, height: unit }
    case 'bottom':
      return { x, y: y + half, width: unit, height: half }
    case 'left':
      return { x, y, width: half, height: unit }
    default:
      return { x, y, width: unit, height: unit }
  }
}
