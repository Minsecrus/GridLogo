import type { CellMap, RenderMode } from '../types/grid'
import { CANVAS_SIZE } from './constants'
import { getFillPath, parseCellKey } from './gridGeometry'
import { normalizeFillsForMode } from './gridState'
import { getRoundedPathGroups } from './roundedGeometry'

export function createSvgMarkup(cells: CellMap, gridSize: number, mode: RenderMode) {
  const unit = CANVAS_SIZE / gridSize
  const shapes: string[] = []

  if (mode === 'rounded') {
    const groups = getRoundedPathGroups(cells, gridSize)

    groups.forEach((group) => {
      shapes.push('<g>')
      group.paths.forEach((path) => {
        shapes.push(`<path d="${path}" fill="${group.color}" stroke="${group.color}" stroke-width="1" stroke-linejoin="round" />`)
      })
      shapes.push('</g>')
    })

    return [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}" width="${CANVAS_SIZE}" height="${CANVAS_SIZE}">`,
      `<rect width="${CANVAS_SIZE}" height="${CANVAS_SIZE}" fill="none" />`,
      ...shapes,
      '</svg>',
    ].join('')
  }

  Object.entries(cells).forEach(([key, fills]) => {
    const visibleFills = normalizeFillsForMode(fills, 'raw')
    const { row, column } = parseCellKey(key)
    const x = column * unit
    const y = row * unit

    visibleFills.forEach((fill) => {
      shapes.push(`<path d="${getFillPath(fill.kind, x, y, unit)}" fill="${fill.color}" />`)
    })
  })

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}" width="${CANVAS_SIZE}" height="${CANVAS_SIZE}">`,
    `<rect width="${CANVAS_SIZE}" height="${CANVAS_SIZE}" fill="none" />`,
    ...shapes,
    '</svg>',
  ].join('')
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function exportSvg(svgMarkup: string) {
  downloadBlob(new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' }), 'gridlogo.svg')
}

export async function exportPng(svgMarkup: string) {
  const image = new Image()
  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(svgBlob)

  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve()
    image.onerror = () => reject(new Error('Unable to render SVG for PNG export.'))
    image.src = url
  })

  const canvas = document.createElement('canvas')
  canvas.width = CANVAS_SIZE
  canvas.height = CANVAS_SIZE
  const context = canvas.getContext('2d')

  if (!context) {
    URL.revokeObjectURL(url)
    return
  }

  context.drawImage(image, 0, 0)
  URL.revokeObjectURL(url)

  canvas.toBlob((blob) => {
    if (blob) {
      downloadBlob(blob, 'gridlogo.png')
    }
  }, 'image/png')
}
