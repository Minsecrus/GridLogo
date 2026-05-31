import {
  type MouseEvent,
  type PointerEvent,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppHeader } from "./components/AppHeader";
import { ControlPanel } from "./components/ControlPanel";
import { InspectorPanel } from "./components/InspectorPanel";
import { LogoCanvas } from "./components/LogoCanvas";
import { DEFAULT_GRID_SIZE, PALETTE } from "./lib/constants";
import { createSvgMarkup, exportPng, exportSvg } from "./lib/exportLogo";
import { detectFillKind, getCellFromPoint } from "./lib/gridGeometry";
import { clearCell, clearGrid, upsertFill } from "./lib/gridState";
import type { CellMap, PointerStart, RenderMode } from "./types/grid";

function App() {
  const [gridSize, setGridSize] = useState(DEFAULT_GRID_SIZE);
  const [selectedColor, setSelectedColor] = useState(PALETTE[0]);
  const [mode, setMode] = useState<RenderMode>("raw");
  const [cells, setCells] = useState<CellMap>({});
  const pointerStart = useRef<PointerStart | null>(null);
  const usedCellCount = useMemo(() => Object.keys(cells).length, [cells]);
  const svgMarkup = useMemo(
    () => createSvgMarkup(cells, gridSize, mode),
    [cells, gridSize, mode],
  );

  function handlePointerDown(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0) {
      pointerStart.current = null;
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    const targetCell = getCellFromPoint(
      event.clientX,
      event.clientY,
      event.currentTarget.getBoundingClientRect(),
      gridSize,
    );

    pointerStart.current = {
      cellKey: targetCell.key,
      x: event.clientX,
      y: event.clientY,
    };
  }

  function handlePointerUp(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0) {
      pointerStart.current = null;
      return;
    }

    const start = pointerStart.current;
    pointerStart.current = null;

    if (!start) {
      return;
    }

    const kind = detectFillKind(start, event.clientX, event.clientY, mode);
    setCells((currentCells) =>
      upsertFill(currentCells, start.cellKey, kind, selectedColor),
    );
  }

  function handleGridSizeChange(nextSize: number) {
    setGridSize(nextSize);
    setCells(clearGrid());
  }

  function handleContextMenu(event: MouseEvent<SVGSVGElement>) {
    event.preventDefault();
    pointerStart.current = null;

    const targetCell = getCellFromPoint(
      event.clientX,
      event.clientY,
      event.currentTarget.getBoundingClientRect(),
      gridSize,
    );

    setCells((currentCells) => clearCell(currentCells, targetCell.key));
  }

  return (
    <main className="min-h-screen text-neutral-950">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 py-5">
        <AppHeader
          onClear={() => setCells(clearGrid())}
          onExportPng={() => void exportPng(svgMarkup)}
          onExportSvg={() => exportSvg(svgMarkup)}
        />

        <section className="grid flex-1 grid-cols-1 gap-5 py-5 lg:grid-cols-[260px_minmax(0,1fr)_260px]">
          <ControlPanel
            gridSize={gridSize}
            mode={mode}
            onColorChange={setSelectedColor}
            onGridSizeChange={handleGridSizeChange}
            onModeChange={setMode}
            selectedColor={selectedColor}
          />

          <LogoCanvas
            cells={cells}
            gridSize={gridSize}
            mode={mode}
            onContextMenu={handleContextMenu}
            onPointerDown={handlePointerDown}
            onPointerLeave={() => {
              pointerStart.current = null;
            }}
            onPointerUp={handlePointerUp}
          />

          <InspectorPanel
            mode={mode}
            selectedColor={selectedColor}
            usedCellCount={usedCellCount}
          />
        </section>
      </div>
    </main>
  );
}

export default App;
