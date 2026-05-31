import type { FillKind } from '../types/grid'

export const PALETTE = [
  '#111111',
  '#ffffff',
  '#14b8a6',
  '#22c55e',
  '#f59e0b',
  '#ef4444',
  '#3b82f6',
  '#8b5cf6',
]

export const CANVAS_SIZE = 720
export const DEFAULT_GRID_SIZE = 8

export const directionLabels: Record<FillKind, string> = {
  full: 'Full cell',
  top: 'Top half',
  right: 'Right half',
  bottom: 'Bottom half',
  left: 'Left half',
  'top-left': 'Top-left triangle',
  'top-right': 'Top-right triangle',
  'bottom-left': 'Bottom-left triangle',
  'bottom-right': 'Bottom-right triangle',
}
