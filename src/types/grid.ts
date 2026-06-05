export type FillKind =
  | 'full'
  | 'top'
  | 'right'
  | 'bottom'
  | 'left'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'

export type RenderMode = 'raw' | 'rounded'

export type PaintMode = 'outline' | 'filled'

export type ThemeMode = 'light' | 'dark'

export type Fill = {
  id: string
  kind: FillKind
  color: string
}

export type CellMap = Record<string, Fill[]>

export type PointerStart = {
  cellKey: string
  x: number
  y: number
}

export type RoundedPathGroup = {
  color: string
  paths: string[]
}
