import { Moon, Pipette, Sun } from 'lucide-react'
import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from 'react'
import { PALETTE } from '../lib/constants'
import type { ThemeMode } from '../types/grid'

type ColorPanelProps = {
  customColors: string[]
  selectedColor: string
  theme: ThemeMode
  onCustomColorAdd: (color: string) => void
  onCustomColorRemove: (color: string) => void
  onColorChange: (color: string) => void
  onThemeChange: (theme: ThemeMode) => void
}

const defaultPendingColors: Record<ThemeMode, string> = {
  dark: '#1b2118',
  light: '#f8faf4',
}

function getReadableIconColor(color: string) {
  const hex = color.replace('#', '')
  const red = Number.parseInt(hex.slice(0, 2), 16)
  const green = Number.parseInt(hex.slice(2, 4), 16)
  const blue = Number.parseInt(hex.slice(4, 6), 16)
  const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255

  return luminance > 0.55 ? '#20231f' : '#ffffff'
}

export function ColorPanel({
  customColors,
  selectedColor,
  theme,
  onCustomColorAdd,
  onCustomColorRemove,
  onColorChange,
  onThemeChange,
}: ColorPanelProps) {
  const defaultPendingColor = defaultPendingColors[theme]
  const [pendingColor, setPendingColor] = useState(defaultPendingColor)
  const dragState = useRef<{ color: string | null; dragged: boolean; scrollLeft: number; x: number } | null>(null)
  const paletteRef = useRef<HTMLDivElement | null>(null)
  const previousCustomColorCount = useRef(customColors.length)

  useEffect(() => {
    setPendingColor((currentColor) =>
      Object.values(defaultPendingColors).includes(currentColor) ? defaultPendingColor : currentColor,
    )
  }, [defaultPendingColor])

  useEffect(() => {
    if (customColors.length > previousCustomColorCount.current) {
      paletteRef.current?.scrollTo({
        behavior: 'smooth',
        left: paletteRef.current.scrollWidth,
      })
    }

    previousCustomColorCount.current = customColors.length
  }, [customColors.length])

  function handlePalettePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) {
      dragState.current = null
      return
    }

    const colorTarget = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-color]')

    dragState.current = {
      color: colorTarget?.dataset.color ?? null,
      dragged: false,
      scrollLeft: event.currentTarget.scrollLeft,
      x: event.clientX,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePalettePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragState.current) {
      return
    }

    const distance = event.clientX - dragState.current.x

    if (Math.abs(distance) > 4) {
      dragState.current.dragged = true
    }

    event.currentTarget.scrollLeft = dragState.current.scrollLeft - distance
  }

  function handlePalettePointerUp(event: PointerEvent<HTMLDivElement>) {
    const state = dragState.current
    dragState.current = null
    event.currentTarget.releasePointerCapture(event.pointerId)

    if (state?.color && !state.dragged) {
      onColorChange(state.color)
    }
  }

  return (
    <section aria-label="Color and theme controls" className="workspace-island color-island">
      <div
        className="palette-row"
        onPointerCancel={handlePalettePointerUp}
        onPointerDown={handlePalettePointerDown}
        onPointerLeave={() => {
          dragState.current = null
        }}
        onPointerMove={handlePalettePointerMove}
        onPointerUp={handlePalettePointerUp}
        ref={paletteRef}
      >
        {PALETTE.map((color) => (
          <button
            key={color}
            aria-label={`Select ${color}`}
            className={`color-swatch ${selectedColor === color ? 'is-active' : ''}`}
            data-color={color}
            style={{ backgroundColor: color }}
            type="button"
          />
        ))}
        {customColors.map((color) => (
          <button
            key={color}
            aria-label={`Select custom color ${color}`}
            className={`color-swatch custom-color-chip ${selectedColor === color ? 'is-active' : ''}`}
            data-color={color}
            onContextMenu={(event) => {
              event.preventDefault()
              onCustomColorRemove(color)
            }}
            style={{ backgroundColor: color }}
            title="Right-click to remove"
            type="button"
          />
        ))}
      </div>
      <div className="custom-color-actions">
        <label
        aria-label="Choose custom color"
        className="color-swatch custom-swatch"
        style={
          {
            '--pending-color': pendingColor,
            '--pending-icon-color': getReadableIconColor(pendingColor),
          } as CSSProperties
        }
        title="Custom color"
      >
          <Pipette aria-hidden="true" size={17} />
          <input
            aria-label="Choose custom color"
            onChange={(event) => setPendingColor(event.target.value)}
            type="color"
            value={pendingColor}
          />
        </label>
        <button
        aria-label="Add custom color"
        className="switch-button confirm-color-button"
        onClick={() => {
          onCustomColorAdd(pendingColor)
          setPendingColor(defaultPendingColor)
        }}
          title="Add custom color"
          type="button"
        >
          +
        </button>
      </div>

      <div className="switch-row compact" role="group" aria-label="Theme mode">
        <button
          aria-label="Light theme"
          className={`switch-button ${theme === 'light' ? 'is-active' : ''}`}
          onClick={() => onThemeChange('light')}
          title="Light"
          type="button"
        >
          <Sun size={17} />
        </button>
        <button
          aria-label="Dark theme"
          className={`switch-button ${theme === 'dark' ? 'is-active' : ''}`}
          onClick={() => onThemeChange('dark')}
          title="Dark"
          type="button"
        >
          <Moon size={17} />
        </button>
      </div>
    </section>
  )
}
