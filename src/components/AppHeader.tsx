import { FileCode2, Grid3X3, ImageDown, RotateCcw } from 'lucide-react'

type AppHeaderProps = {
  onClear: () => void
  onExportPng: () => void
  onExportSvg: () => void
}

export function AppHeader({ onClear, onExportPng, onExportSvg }: AppHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-300 pb-4">
      <div className="flex items-center gap-3">
        <div className="grid size-10 place-items-center rounded-md bg-neutral-950 text-white">
          <Grid3X3 size={22} strokeWidth={2} />
        </div>
        <h1 className="text-xl font-semibold tracking-normal">GridLogo</h1>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          aria-label="Clear canvas"
          className="inline-flex size-10 items-center justify-center gap-2 rounded-md border border-neutral-300 bg-white text-sm font-medium transition hover:bg-neutral-100 sm:w-auto sm:px-3"
          onClick={onClear}
          title="Clear"
          type="button"
        >
          <RotateCcw size={17} />
          <span className="hidden sm:inline">Clear</span>
        </button>
        <button
          aria-label="Export SVG"
          className="inline-flex size-10 items-center justify-center gap-2 rounded-md bg-neutral-950 text-sm font-medium text-white transition hover:bg-neutral-800 sm:w-auto sm:px-3"
          onClick={onExportSvg}
          title="SVG"
          type="button"
        >
          <FileCode2 size={17} />
          <span className="hidden sm:inline">SVG</span>
        </button>
        <button
          aria-label="Export PNG"
          className="inline-flex size-10 items-center justify-center gap-2 rounded-md bg-teal-600 text-sm font-medium text-white transition hover:bg-teal-700 sm:w-auto sm:px-3"
          onClick={onExportPng}
          title="PNG"
          type="button"
        >
          <ImageDown size={17} />
          <span className="hidden sm:inline">PNG</span>
        </button>
      </div>
    </header>
  )
}
