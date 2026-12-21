import type { DiagramFlow } from './diagramTypes'

const nodeHeight = 56
const nodeWidth = 154
const padding = 10
const cardGap = 12

export interface Bounds {
  x: number
  y: number
  width: number
  height: number
}

export function layoutFlow(stages: DiagramFlow['stages'], vertical: boolean, horizontalGap = 100) {
  const nodes = new Map<string, Bounds>()
  const groups = new Map<string, Bounds>()
  let offset = padding
  let extent = 0

  for (const { nodes: ids, group } of stages) {
    const stack = group ? vertical : !vertical
    const columns = stack ? 1 : ids.length
    const rows = stack ? ids.length : 1
    const width = vertical ? (columns === 1 ? 228 : 140) : nodeWidth
    const inset = group ? padding : 0
    const heading = group ? (group.subtitle ? 46 : 30) : 0
    const stageWidth = columns * width + (columns - 1) * cardGap + inset * 2
    const stageHeight = rows * nodeHeight + (rows - 1) * cardGap + heading + inset
    const x = vertical ? (320 - stageWidth) / 2 : offset
    const y = vertical ? offset : (150 - stageHeight) / 2

    if (group) groups.set(group.id, { x, y, width: stageWidth, height: stageHeight })
    ids.forEach((id, index) => {
      nodes.set(id, {
        x: x + inset + (stack ? 0 : index * (width + cardGap)),
        y: y + heading + (stack ? index * (nodeHeight + cardGap) : 0),
        width,
        height: nodeHeight,
      })
    })

    extent = offset + (vertical ? stageHeight : stageWidth) + padding
    offset = extent - padding + (vertical ? 64 : horizontalGap)
  }

  return { nodes, groups, width: vertical ? 320 : extent, height: vertical ? extent : 150 }
}

export function linkPoints(source: Bounds, target: Bounds, vertical: boolean) {
  if (vertical) {
    const sourceCenter = source.x + source.width / 2
    const targetCenter = target.x + target.width / 2
    const startX = Math.max(source.x + 12, Math.min(targetCenter, source.x + source.width - 12))
    const endX = Math.max(target.x + 12, Math.min(sourceCenter, target.x + target.width - 12))
    return { source: [startX, source.y + source.height], target: [endX, target.y] } satisfies Points
  }

  const endY = target.y + target.height / 2
  const startY = Math.max(source.y + 14, Math.min(endY, source.y + source.height - 14))
  return { source: [source.x + source.width, startY], target: [target.x, endY] } satisfies Points
}

interface Points {
  source: [number, number]
  target: [number, number]
}
