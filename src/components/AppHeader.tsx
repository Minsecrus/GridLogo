import { FileCode2, Grid3X3, ImageDown, Info, Moon, RotateCcw, Sun, X } from 'lucide-react'
import { useRef } from 'react'
import type { PaintMode, RenderMode, ThemeMode } from '../types/grid'

type AppHeaderProps = {
  mode: RenderMode
  paintMode: PaintMode
  theme: ThemeMode
  usedCellCount: number
  onThemeChange: (theme: ThemeMode) => void
  onClear: () => void
  onExportPng: () => void
  onExportSvg: () => void
}

export function AppHeader({
  mode,
  paintMode,
  theme,
  usedCellCount,
  onThemeChange,
  onClear,
  onExportPng,
  onExportSvg,
}: AppHeaderProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)

  return (
    <header className="logo-command-mark" aria-label="GridLogo actions">
      <div className="brand-chip">
        <Grid3X3 size={20} strokeWidth={2.1} />
        <span>GridLogo</span>
      </div>

      <div className="ogo-actions" aria-label="Primary actions">
        <button aria-label="Clear canvas" className="ogo-button" onClick={onClear} title="Clear" type="button">
          <RotateCcw size={18} />
        </button>
        <button aria-label="Export SVG" className="ogo-button" onClick={onExportSvg} title="SVG" type="button">
          <FileCode2 size={18} />
        </button>
        <button aria-label="Export PNG" className="ogo-button accent" onClick={onExportPng} title="PNG" type="button">
          <ImageDown size={18} />
        </button>
      </div>

      <div className="mobile-theme-switch switch-row compact" role="group" aria-label="Theme mode">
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

      <p className="mode-caption">
        {mode} / {paintMode} / <span>{usedCellCount}</span>
      </p>

      <button
        aria-label="About GridLogo"
        className="ogo-button info-button"
        onClick={() => dialogRef.current?.showModal()}
        title="Info"
        type="button"
      >
        <Info size={18} />
      </button>

      <dialog className="info-dialog" ref={dialogRef}>
        <div className="info-dialog-body">
          <button
            aria-label="Close"
            className="ogo-button dialog-close-button"
            onClick={() => dialogRef.current?.close()}
            title="Close"
            type="button"
          >
            <X size={18} />
          </button>
          <h2>GridLogo</h2>
          <p>
            A lightweight grid icon designer for building crisp marks, rounded logo forms, and exportable SVG or PNG assets.
          </p>
          <a href="https://github.com/Minsecrus/GridLogo" rel="noreferrer" target="_blank">
            github.com/Minsecrus/GridLogo
          </a>
        </div>
      </dialog>
    </header>
  )
}
