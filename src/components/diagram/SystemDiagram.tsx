import { Link } from 'react-router'
import { linkHorizontal, linkVertical } from 'd3-shape'
import { useEffect, useId, useRef, useState } from 'react'
import type { DiagramData, DiagramFlow, DiagramNode } from './diagramTypes'
import { layoutFlow, linkPoints } from './layout'
import type { Bounds } from './layout'
import './systemDiagram.css'

const horizontalLink = linkHorizontal()
const verticalLink = linkVertical()

const kinds = {
  actor: 'Actor',
  application: 'Application',
  compute: 'Compute',
  storage: 'Data store',
  annotation: 'Annotation',
} as const

function NodeCard({ node, bounds, onSelect, selected, detailsId }: {
  node: DiagramNode
  bounds: Bounds
  onSelect: (node: DiagramNode, trigger: SVGGElement) => void
  selected: boolean
  detailsId: string
}) {
  const { x, y, width, height } = bounds
  const className = `diagram-node diagram-node--${node.kind}`
  const graphic = (
    <g transform={`translate(${x}, ${y})`} aria-hidden="true">
      <rect width={width} height={height} rx={node.kind === 'actor' ? 28 : 8} />
      <text x={width / 2} y={node.subtitle ? 24 : 33} className="diagram-node-title">
        {node.title}{node.href && ' ↗'}
      </text>
      {node.subtitle && (
        <text x={width / 2} y={42} className="diagram-node-subtitle">{node.subtitle}</text>
      )}
    </g>
  )
  const label = node.subtitle ? `${node.title}, ${node.subtitle}` : node.title

  return node.href ? (
    <Link className={className} to={node.href} aria-label={`Open ${node.title}`}>
      {graphic}
    </Link>
  ) : (
    <g
      className={className}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-controls={detailsId}
      aria-label={label}
      onClick={(event) => onSelect(node, event.currentTarget)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect(node, event.currentTarget)
        }
      }}
    >
      {graphic}
    </g>
  )
}

function FlowChart({ flow, nodes }: { flow: DiagramFlow; nodes: DiagramData['nodes'] }) {
  const id = useId()
  const container = useRef<HTMLElement>(null)
  const detail = useRef<HTMLHeadingElement>(null)
  const trigger = useRef<SVGGElement | null>(null)
  const [availableWidth, setAvailableWidth] = useState<number>()
  const [selected, setSelected] = useState<DiagramNode | null>(null)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setAvailableWidth(entry.contentRect.width))
    if (container.current) observer.observe(container.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (selected) detail.current?.focus()
  }, [selected])

  function select(node: DiagramNode, target: SVGGElement) {
    trigger.current = target
    setSelected(node)
  }

  function closeDetails() {
    setSelected(null)
    trigger.current?.focus()
  }

  const horizontal = layoutFlow(flow.stages, false)
  const width = availableWidth ?? horizontal.width
  const alongside = selected !== null && width >= Math.max(690, horizontal.width * 0.8 + 252)
  const chartWidth = width - (alongside ? 252 : 0)
  const vertical = chartWidth < horizontal.width * 0.8
  const extraGap = Math.max(0, chartWidth - horizontal.width) / Math.max(1, flow.stages.length - 1)
  const layout = vertical ? layoutFlow(flow.stages, true) : layoutFlow(flow.stages, false, 100 + extraGap)
  const endpoints = new Map([...layout.nodes, ...layout.groups])
  const makeLink = vertical ? verticalLink : horizontalLink
  const name = (key: string) => nodes[key]?.title ??
    flow.stages.find((stage) => stage.group?.id === key)?.group?.title

  return (
    <section ref={container} className="diagram-flow" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}>{flow.title}</h3>
      {flow.description && <p>{flow.description}</p>}
      <div className={alongside ? "diagram-content diagram-content--split" : "diagram-content"}>
        <svg
          className="diagram-flow-chart"
          role="group"
          aria-labelledby={`${id}-title`}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          width={layout.width}
          height={layout.height}
        >
          <defs>
            {[false, true].map((unconfirmed) => (
              <marker key={String(unconfirmed)} id={`${id}-arrow-${unconfirmed}`}
                viewBox="0 0 8 8" refX="8" refY="4" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M 0 0 L 8 4 L 0 8 Z" className={unconfirmed ? 'diagram-pending' : 'diagram-arrow'} />
              </marker>
            ))}
          </defs>
          {flow.stages.map(({ group }) => {
            if (!group) return null
            const bounds = layout.groups.get(group.id)!
            return (
              <g key={group.id} className="diagram-replicas">
                <rect {...bounds} rx="11" />
                <text x={bounds.x + bounds.width / 2} y={bounds.y + 20}>{group.title}</text>
                {group.subtitle && (
                  <text className="diagram-replicas-subtitle" x={bounds.x + bounds.width / 2} y={bounds.y + 35}>
                    {group.subtitle}
                  </text>
                )}
              </g>
            )
          })}
          {flow.connections.map(({ from, to, label, unconfirmed = false }) => {
            const points = linkPoints(endpoints.get(from)!, endpoints.get(to)!, vertical)
            const x = (points.source[0] + points.target[0]) / 2
            const y = (points.source[1] + points.target[1]) / 2
            const labelY = vertical ? y - (label.length - 1) * 7
              : y > layout.height / 2 + 4 ? y + 14
                : y - 8 - (label.length - 1) * 14
            return (
              <g key={`${from}-${to}`} className={unconfirmed ? 'diagram-edge diagram-edge--pending' : 'diagram-edge'} aria-hidden="true">
                <path d={makeLink(points) ?? undefined} markerEnd={`url(#${id}-arrow-${unconfirmed})`} />
                <text x={x} y={labelY}>
                  {label.map((line, index) => <tspan key={line} x={x} dy={index === 0 ? 0 : 14}>{line}</tspan>)}
                </text>
              </g>
            )
          })}
          {Array.from(layout.nodes, ([key, bounds]) => (
            <NodeCard key={key} node={nodes[key]} bounds={bounds} onSelect={select} selected={nodes[key] === selected} detailsId={`${id}-details`} />
          ))}
        </svg>
        <section id={`${id}-details`} className="diagram-details" aria-labelledby={`${id}-detail-title`} hidden={!selected}>
          <h4 id={`${id}-detail-title`} ref={detail} tabIndex={-1}>{selected?.title}</h4>
          <p>{selected?.description}</p>
          <button type="button" onClick={closeDetails}>Close details</button>
        </section>
      </div>
      <details className="diagram-connections">
        <summary>Connections in text</summary>
        <ul>
          {flow.connections.map(({ from, to, label }) => (
            <li key={`${from}-${to}`}>{name(from)} → {name(to)} · {label.join(' ')}</li>
          ))}
        </ul>
      </details>
    </section>
  )
}

export default function SystemDiagram({ data }: { data: DiagramData }) {
  const usedKinds = new Set(Object.values(data.nodes).map((node) => node.kind))

  return (
    <div className="system-diagram">
      <ul className="diagram-legend" aria-label="Diagram legend">
        {Object.entries(kinds).map(([kind, label]) => usedKinds.has(kind as DiagramNode['kind']) && (
          <li key={kind} className={`diagram-node--${kind}`}>{label}</li>
        ))}
      </ul>
      {data.flows.map((flow) => (
        <FlowChart key={flow.title} flow={flow} nodes={data.nodes} />
      ))}
    </div>
  )
}
