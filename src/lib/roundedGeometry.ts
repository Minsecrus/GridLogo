import type { CellMap, FillKind, RoundedPathGroup } from '../types/grid'
import { CANVAS_SIZE } from './constants'
import { isCellInGrid, parseCellKey } from './gridGeometry'
import { normalizeFillsForMode } from './gridState'

type Point = {
  x: number
  y: number
}

type Edge = {
  end: Point
  start: Point
}

function pointKey(point: Point) {
  return `${point.x}:${point.y}`
}

function edgeKey(start: Point, end: Point) {
  return `${pointKey(start)}>${pointKey(end)}`
}

function parsePoint(key: string): Point {
  const [x, y] = key.split(':').map(Number)
  return { x, y }
}

function getMicroOffsets(kind: FillKind) {
  switch (kind) {
    case 'top':
      return [
        [0, 0],
        [1, 0],
      ]
    case 'right':
      return [
        [1, 0],
        [1, 1],
      ]
    case 'bottom':
      return [
        [0, 1],
        [1, 1],
      ]
    case 'left':
      return [
        [0, 0],
        [0, 1],
      ]
    default:
      return [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ]
  }
}

function buildColorCells(cells: CellMap, gridSize: number) {
  const colorCells = new Map<string, Set<string>>()

  Object.entries(cells).forEach(([key, fills]) => {
    const visibleFills = normalizeFillsForMode(fills, 'rounded')
    const { row, column } = parseCellKey(key)
    const inGrid = isCellInGrid(key, gridSize)

    visibleFills.forEach((fill) => {
      const group = colorCells.get(fill.color) ?? new Set<string>()

      // Cells outside the grid still register their color so stacking order survives a resize.
      if (inGrid) {
        getMicroOffsets(fill.kind).forEach(([xOffset, yOffset]) => {
          group.add(`${column * 2 + xOffset}:${row * 2 + yOffset}`)
        })
      }
      colorCells.set(fill.color, group)
    })
  })

  return colorCells
}

function addBoundaryEdge(edges: Map<string, Edge>, start: Point, end: Point) {
  edges.set(edgeKey(start, end), { end, start })
}

function buildEdges(microCells: Set<string>) {
  const edges = new Map<string, Edge>()

  microCells.forEach((key) => {
    const { x, y } = parsePoint(key)

    if (!microCells.has(`${x}:${y - 1}`)) {
      addBoundaryEdge(edges, { x, y }, { x: x + 1, y })
    }

    if (!microCells.has(`${x + 1}:${y}`)) {
      addBoundaryEdge(edges, { x: x + 1, y }, { x: x + 1, y: y + 1 })
    }

    if (!microCells.has(`${x}:${y + 1}`)) {
      addBoundaryEdge(edges, { x: x + 1, y: y + 1 }, { x, y: y + 1 })
    }

    if (!microCells.has(`${x - 1}:${y}`)) {
      addBoundaryEdge(edges, { x, y: y + 1 }, { x, y })
    }
  })

  return edges
}

function traceLoops(edges: Map<string, Edge>) {
  const outgoing = new Map<string, Edge[]>()

  edges.forEach((edge) => {
    const key = pointKey(edge.start)
    outgoing.set(key, [...(outgoing.get(key) ?? []), edge])
  })

  const unused = new Set(edges.keys())
  const loops: Point[][] = []

  while (unused.size > 0) {
    const firstKey = unused.values().next().value as string
    const firstEdge = edges.get(firstKey)

    if (!firstEdge) {
      unused.delete(firstKey)
      continue
    }

    const loop: Point[] = [firstEdge.start]
    let current = firstEdge

    while (current) {
      unused.delete(edgeKey(current.start, current.end))
      loop.push(current.end)

      if (pointKey(current.end) === pointKey(loop[0])) {
        break
      }

      const candidates = outgoing.get(pointKey(current.end)) ?? []
      const next = candidates.find((edge) => unused.has(edgeKey(edge.start, edge.end)))

      if (!next) {
        break
      }

      current = next
    }

    if (loop.length > 3) {
      loops.push(loop)
    }
  }

  return loops
}

function scalePoint(point: Point, microSize: number): Point {
  return {
    x: point.x * microSize,
    y: point.y * microSize,
  }
}

function isCollinear(previous: Point, point: Point, next: Point) {
  return (
    (previous.x === point.x && point.x === next.x) ||
    (previous.y === point.y && point.y === next.y)
  )
}

function simplifyLoop(points: Point[]) {
  let simplified = points

  while (simplified.length > 2) {
    const nextPoints = simplified.filter((point, index) => {
      const previous = simplified[(index - 1 + simplified.length) % simplified.length]
      const next = simplified[(index + 1) % simplified.length]

      return !isCollinear(previous, point, next)
    })

    if (nextPoints.length === simplified.length) {
      return simplified
    }

    simplified = nextPoints
  }

  return simplified
}

function roundedLoopPath(loop: Point[], microSize: number) {
  const points = simplifyLoop(loop.slice(0, -1)).map((point) => scalePoint(point, microSize))
  const radius = microSize
  const commands: string[] = []

  points.forEach((point, index) => {
    const previous = points[(index - 1 + points.length) % points.length]
    const next = points[(index + 1) % points.length]
    const fromLength = Math.hypot(point.x - previous.x, point.y - previous.y)
    const toLength = Math.hypot(next.x - point.x, next.y - point.y)
    const cornerRadius = Math.min(radius, fromLength / 2, toLength / 2)
    const before = {
      x: point.x + ((previous.x - point.x) / fromLength) * cornerRadius,
      y: point.y + ((previous.y - point.y) / fromLength) * cornerRadius,
    }
    const after = {
      x: point.x + ((next.x - point.x) / toLength) * cornerRadius,
      y: point.y + ((next.y - point.y) / toLength) * cornerRadius,
    }

    if (index === 0) {
      commands.push(`M ${before.x} ${before.y}`)
    } else {
      commands.push(`L ${before.x} ${before.y}`)
    }

    commands.push(`Q ${point.x} ${point.y} ${after.x} ${after.y}`)
  })

  commands.push('Z')

  return commands.join(' ')
}

export function getRoundedPathGroups(cells: CellMap, gridSize: number): RoundedPathGroup[] {
  const microSize = CANVAS_SIZE / gridSize / 2
  const colorCells = buildColorCells(cells, gridSize)

  return Array.from(colorCells.entries())
    .filter(([, microCells]) => microCells.size > 0)
    .map(([color, microCells]) => ({
      color,
      paths: traceLoops(buildEdges(microCells)).map((loop) => roundedLoopPath(loop, microSize)),
    }))
}
