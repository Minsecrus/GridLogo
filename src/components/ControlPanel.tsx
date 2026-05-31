import { PaintBucket, Square, SwatchBook } from 'lucide-react'
import type { RenderMode } from '../types/grid'
import { PALETTE } from '../lib/constants'

type ControlPanelProps = {
  gridSize: number
  mode: RenderMode
  selectedColor: string
  onColorChange: (color: string) => void
  onGridSizeChange: (size: number) => void
  onModeChange: (mode: RenderMode) => void
}

export function ControlPanel({
  gridSize,
  mode,
  selectedColor,
  onColorChange,
  onGridSizeChange,
  onModeChange,
}: ControlPanelProps) {
  return (
    <aside className="space-y-5 lg:border-r lg:border-neutral-300 lg:pr-5">
      <div className="grid grid-cols-2 gap-4 lg:block lg:space-y-5">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-normal text-neutral-500">
            <Square size={16} />
            Canvas
          </h2>
          <label className="mt-4 block">
            <span className="flex items-center justify-between text-sm font-medium">
              Grid size
              <span className="tabular-nums">
                {gridSize} x {gridSize}
              </span>
            </span>
            <input
              className="mt-3 h-2 w-full accent-neutral-950"
              max={16}
              min={2}
              onChange={(event) => onGridSizeChange(Number(event.target.value))}
              type="range"
              value={gridSize}
            />
          </label>
        </div>

        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-normal text-neutral-500">
            <PaintBucket size={16} />
            Fill mode
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-2 rounded-md border border-neutral-300 bg-white p-1">
            {(['raw', 'rounded'] as const).map((option) => (
              <button
                key={option}
                className={`h-9 rounded px-2 text-sm font-medium capitalize transition ${
                  mode === option ? 'bg-neutral-950 text-white' : 'text-neutral-600 hover:bg-neutral-100'
                }`}
                onClick={() => onModeChange(option)}
                type="button"
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-normal text-neutral-500">
          <SwatchBook size={16} />
          Palette
        </h2>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {PALETTE.map((color) => (
            <button
              key={color}
              aria-label={`Select ${color}`}
              className={`h-10 rounded-md border transition ${
                selectedColor === color
                  ? 'border-neutral-950 ring-2 ring-neutral-950 ring-offset-2'
                  : 'border-neutral-300 hover:border-neutral-500'
              }`}
              onClick={() => onColorChange(color)}
              style={{ backgroundColor: color }}
              type="button"
            />
          ))}
        </div>
      </div>
    </aside>
  )
}
