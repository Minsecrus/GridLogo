import { Minus, Plus, Radius, Square, Waves } from 'lucide-react'
import type { ReactNode } from 'react'
import type { PaintMode, RenderMode } from '../types/grid'

type ControlPanelProps = {
  gridSize: number
  mode: RenderMode
  paintMode: PaintMode
  onGridSizeChange: (size: number) => void
  onModeChange: (mode: RenderMode) => void
  onPaintModeChange: (mode: PaintMode) => void
}

function ToggleButton({
  active,
  children,
  label,
  onClick,
}: {
  active: boolean
  children: ReactNode
  label: string
  onClick: () => void
}) {
  return (
    <button
      aria-label={label}
      className={`switch-button ${active ? 'is-active' : ''}`}
      onClick={onClick}
      title={label}
      type="button"
    >
      {children}
    </button>
  )
}

export function ControlPanel({
  gridSize,
  mode,
  paintMode,
  onGridSizeChange,
  onModeChange,
  onPaintModeChange,
}: ControlPanelProps) {
  return (
    <section aria-label="Logo structure controls" className="workspace-island structure-island">
      <div className="switch-row" role="group" aria-label="Geometry mode">
        <ToggleButton active={mode === 'raw'} label="Raw mode" onClick={() => onModeChange('raw')}>
          <Square size={17} />
        </ToggleButton>
        <ToggleButton active={mode === 'rounded'} label="Rounded mode" onClick={() => onModeChange('rounded')}>
          <Radius size={17} />
        </ToggleButton>
      </div>

      <div className="switch-row" role="group" aria-label="Paint mode">
        <ToggleButton active={paintMode === 'outline'} label="Outline mode" onClick={() => onPaintModeChange('outline')}>
          <Waves size={17} />
        </ToggleButton>
        <ToggleButton active={paintMode === 'filled'} label="Filled mode" onClick={() => onPaintModeChange('filled')}>
          <Square fill="currentColor" size={17} />
        </ToggleButton>
      </div>

      <div className="stepper-row compact-stepper" aria-label={`Grid size ${gridSize} x ${gridSize}`}>
        <button
          aria-label="Decrease grid size"
          className="icon-switch-button"
          disabled={gridSize <= 2}
          onClick={() => onGridSizeChange(Math.max(2, gridSize - 1))}
          type="button"
        >
          <Minus size={17} />
        </button>
        <button
          aria-label="Increase grid size"
          className="icon-switch-button"
          disabled={gridSize >= 16}
          onClick={() => onGridSizeChange(Math.min(16, gridSize + 1))}
          type="button"
        >
          <Plus size={17} />
        </button>
      </div>
    </section>
  )
}
