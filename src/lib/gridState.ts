import type { CellMap, FillKind, RenderMode } from '../types/grid'
import { isCellInGrid } from './gridGeometry'

function createFillId(kind: FillKind) {
  return `${kind}-${crypto.randomUUID()}`
}

export function cellsInGrid(cells: CellMap, gridSize: number): CellMap {
  return Object.fromEntries(Object.entries(cells).filter(([key]) => isCellInGrid(key, gridSize)))
}

export function normalizeFillsForMode(fills: CellMap[string], mode: RenderMode) {
  if (mode === 'raw') {
    return fills
  }

  return fills.filter((fill) => !fill.kind.includes('-'))
}

export function upsertFill(cells: CellMap, key: string, kind: FillKind, color: string): CellMap {
  const existing = cells[key] ?? []
  const withoutSameKind = existing.filter((fill) => fill.kind !== kind)

  return {
    ...cells,
    [key]: [...withoutSameKind, { id: createFillId(kind), kind, color }],
  }
}

export function clearGrid(): CellMap {
  return {}
}

export function clearCell(cells: CellMap, key: string): CellMap {
  if (!cells[key]) {
    return cells
  }

  const nextCells = { ...cells }
  delete nextCells[key]

  return nextCells
}
