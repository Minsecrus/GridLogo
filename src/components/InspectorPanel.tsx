import type { FillKind, RenderMode } from '../types/grid'
import { directionLabels } from '../lib/constants'
import { GestureIcon } from './GestureIcon'

type InspectorPanelProps = {
  mode: RenderMode
}

export function InspectorPanel({ mode }: InspectorPanelProps) {
  return (
    <section aria-label="Gesture map" className="gesture-dock">
      {(Object.keys(directionLabels) as FillKind[]).map((kind) => (
        <GestureIcon
          key={kind}
          disabled={mode === 'rounded' && kind.includes('-')}
          kind={kind}
          label={directionLabels[kind]}
        />
      ))}
    </section>
  )
}
