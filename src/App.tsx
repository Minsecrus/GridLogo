import {
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppHeader } from "./components/AppHeader";
import { ColorPanel } from "./components/ColorPanel";
import { ControlPanel } from "./components/ControlPanel";
import { InspectorPanel } from "./components/InspectorPanel";
import { LogoCanvas } from "./components/LogoCanvas";
import { DEFAULT_GRID_SIZE, PALETTE } from "./lib/constants";
import { createSvgMarkup, exportPng, exportSvg } from "./lib/exportLogo";
import { detectFillKind, getCellFromPoint } from "./lib/gridGeometry";
import { cellsInGrid, clearCell, clearGrid, upsertFill } from "./lib/gridState";
import type { CellMap, Fill, FillKind, PaintMode, PointerStart, RenderMode, ThemeMode } from "./types/grid";

const STORAGE_KEY = "gridlogo-state";
const fillKinds: FillKind[] = [
  "full",
  "top",
  "right",
  "bottom",
  "left",
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
];

type StoredGridState = {
  cells: CellMap;
  customColors?: string[];
  gridSize: number;
  mode?: RenderMode;
  paintMode?: PaintMode;
  theme?: ThemeMode;
};

function isFill(value: unknown): value is Fill {
  if (!value || typeof value !== "object") {
    return false;
  }

  const fill = value as Partial<Fill>;

  return (
    typeof fill.id === "string" &&
    typeof fill.color === "string" &&
    fillKinds.includes(fill.kind as FillKind)
  );
}

function isCellMap(value: unknown): value is CellMap {
  return (
    !!value &&
    typeof value === "object" &&
    Object.values(value).every(
      (fills) => Array.isArray(fills) && fills.every(isFill),
    )
  );
}

function isColorList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((color) => typeof color === "string");
}

function loadStoredGridState(): StoredGridState {
  if (typeof window === "undefined") {
    return { cells: {}, customColors: [], gridSize: DEFAULT_GRID_SIZE, mode: "raw", paintMode: "filled", theme: "light" };
  }

  const storedValue = window.localStorage.getItem(STORAGE_KEY);

  if (!storedValue) {
    return { cells: {}, customColors: [], gridSize: DEFAULT_GRID_SIZE, mode: "raw", paintMode: "filled", theme: "light" };
  }

  try {
    const parsedValue = JSON.parse(storedValue) as Partial<StoredGridState>;
    const gridSize =
      typeof parsedValue.gridSize === "number"
        ? parsedValue.gridSize
        : DEFAULT_GRID_SIZE;

    return {
      cells: isCellMap(parsedValue.cells) ? parsedValue.cells : {},
      customColors: isColorList(parsedValue.customColors) ? parsedValue.customColors : [],
      gridSize,
      mode: parsedValue.mode === "rounded" || parsedValue.mode === "raw" ? parsedValue.mode : "raw",
      paintMode: parsedValue.paintMode === "outline" || parsedValue.paintMode === "filled" ? parsedValue.paintMode : "filled",
      theme: parsedValue.theme === "dark" || parsedValue.theme === "light" ? parsedValue.theme : "light",
    };
  } catch {
    return { cells: {}, customColors: [], gridSize: DEFAULT_GRID_SIZE, mode: "raw", paintMode: "filled", theme: "light" };
  }
}

function App() {
  const [storedGridState] = useState(loadStoredGridState);
  const [customColors, setCustomColors] = useState<string[]>(storedGridState.customColors ?? []);
  const [gridSize, setGridSize] = useState(storedGridState.gridSize);
  const [selectedColor, setSelectedColor] = useState(PALETTE[0]);
  const [mode, setMode] = useState<RenderMode>(storedGridState.mode ?? "raw");
  const [paintMode, setPaintMode] = useState<PaintMode>(storedGridState.paintMode ?? "filled");
  const [theme, setTheme] = useState<ThemeMode>(storedGridState.theme ?? "light");
  const [cells, setCells] = useState<CellMap>(storedGridState.cells);
  const pointerStart = useRef<PointerStart | null>(null);
  const usedCellCount = useMemo(() => Object.keys(cellsInGrid(cells, gridSize)).length, [cells, gridSize]);
  const svgMarkup = useMemo(
    () => createSvgMarkup(cells, gridSize, mode, paintMode),
    [cells, gridSize, mode, paintMode],
  );

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ cells, customColors, gridSize, mode, paintMode, theme }));
  }, [cells, customColors, gridSize, mode, paintMode, theme]);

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
  }

  function handleCustomColorAdd(color: string) {
    setCustomColors((currentColors) =>
      currentColors.includes(color) || PALETTE.includes(color)
        ? currentColors
        : [...currentColors, color],
    );
    setSelectedColor(color);
  }

  function handleCustomColorRemove(color: string) {
    setCustomColors((currentColors) => currentColors.filter((customColor) => customColor !== color));
    if (selectedColor === color) {
      setSelectedColor(PALETTE[0]);
    }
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
    <main className="app-shell" data-mode={mode} data-paint={paintMode} data-theme={theme}>
      <div className="workspace">
        <ControlPanel
          gridSize={gridSize}
          mode={mode}
          onGridSizeChange={handleGridSizeChange}
          onModeChange={setMode}
          onPaintModeChange={setPaintMode}
          paintMode={paintMode}
        />

        <ColorPanel
          customColors={customColors}
          onCustomColorAdd={handleCustomColorAdd}
          onCustomColorRemove={handleCustomColorRemove}
          onColorChange={setSelectedColor}
          onThemeChange={setTheme}
          selectedColor={selectedColor}
          theme={theme}
        />

        <AppHeader
          mode={mode}
          onClear={() => setCells(clearGrid())}
          onExportPng={() => void exportPng(svgMarkup)}
          onExportSvg={() => exportSvg(svgMarkup)}
          paintMode={paintMode}
          theme={theme}
          onThemeChange={setTheme}
          usedCellCount={usedCellCount}
        />

        <section className="canvas-zone">
          <LogoCanvas
            cells={cells}
            gridSize={gridSize}
            mode={mode}
            paintMode={paintMode}
            onContextMenu={handleContextMenu}
            onPointerDown={handlePointerDown}
            onPointerLeave={() => {
              pointerStart.current = null;
            }}
            onPointerUp={handlePointerUp}
          />
        </section>

        <InspectorPanel mode={mode} />
      </div>
    </main>
  );
}

export default App;
