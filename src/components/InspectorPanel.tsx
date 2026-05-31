import { MousePointerClick, Radius, Waypoints } from 'lucide-react'
import type { FillKind, RenderMode } from '../types/grid'
import { directionLabels } from '../lib/constants'
import { GestureIcon } from './GestureIcon'

type InspectorPanelProps = {
  mode: RenderMode
  selectedColor: string
  usedCellCount: number
}

export function InspectorPanel({ mode, selectedColor, usedCellCount }: InspectorPanelProps) {
  return (
    <aside className="space-y-5 lg:border-l lg:border-neutral-300 lg:pl-5">
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-normal text-neutral-500">Inspector</h2>
        <dl className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-md border border-neutral-300 bg-white p-3">
            <dt className="text-xs uppercase tracking-normal text-neutral-500">Cells</dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums">{usedCellCount}</dd>
          </div>
          <div className="rounded-md border border-neutral-300 bg-white p-3">
            <dt className="text-xs uppercase tracking-normal text-neutral-500">Color</dt>
            <dd className="mt-2 flex items-center gap-2">
              <span className="size-5 rounded border border-neutral-300" style={{ backgroundColor: selectedColor }} />
              <span className="text-sm font-medium">{selectedColor}</span>
            </dd>
          </div>
        </dl>
      </div>

      <div>
        <h2 className="text-sm font-semibold uppercase tracking-normal text-neutral-500">Gesture map</h2>
        <div className="mt-3 grid grid-cols-3 gap-2 text-neutral-950">
          {(Object.keys(directionLabels) as FillKind[]).map((kind) => (
            <GestureIcon
              key={kind}
              disabled={mode === 'rounded' && kind.includes('-')}
              kind={kind}
              label={directionLabels[kind]}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-neutral-600">
        <div className="grid size-12 place-items-center rounded-md border border-neutral-300 bg-white" title="Click fills a full cell">
          <MousePointerClick size={21} />
        </div>
        <div className="grid size-12 place-items-center rounded-md border border-neutral-300 bg-white" title="Drag inside one cell to choose a direction">
          <Waypoints size={21} />
        </div>
        <div className="grid size-12 place-items-center rounded-md border border-neutral-300 bg-white" title="Rounded mode ignores triangle fills">
          <Radius size={21} />
        </div>
      </div>
    </aside>
  )
}
