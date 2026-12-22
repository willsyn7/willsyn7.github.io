import { Link, useLocation } from 'react-router'
import { useEffect, useRef, useState } from 'react'
import { personalProjects } from '../data/projectFilters'
import { getProjectPageHref } from '../data/projects'
import { diagramAnchors, portfolioRoutes } from '../data/routes'
import type { PortfolioRoute } from '../data/routes'
import './portfolioMinimap.css'

type MapNode = {
  id: string
  label: string
  href?: string
  children?: MapNode[]
}

const routes = portfolioRoutes
const timelineHref = '/#experience-title'
const zones: MapNode[] = [
  {
    id: 'experience', label: 'Experience Farm', children: [
      { id: 'education', label: 'Education Zone', href: routes.education },
      {
        id: 'work', label: 'Work District', href: timelineHref, children: [
          {
            id: 'analytics', label: 'OS Analytics', href: routes['os-analytics'], children: [
              { id: 'system', label: 'System overview', href: `${routes['os-analytics']}#${diagramAnchors.system}` },
              { id: 'go', label: 'Go ingestion', href: routes['go-ingestion'] },
              { id: 'redis', label: 'Redis caching', href: routes['redis-caching'] },
              { id: 'monitor', label: 'Redis monitoring', href: routes['redis-observability'] },
              { id: 'bedrock', label: 'AWS Bedrock', href: routes['bedrock-summarization'] },
              { id: 'auth', label: 'Authentication', href: routes['authentication-middleware'] },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'lab', label: 'Project Lab', children: [
      {
        id: 'projects', label: 'Personal projects', href: routes.projects,
        children: personalProjects.map((project) => ({
          id: project.slug,
          label: project.name,
          href: getProjectPageHref(project),
        })),
      },
    ],
  },
  {
    id: 'outside', label: 'Outskirts of Work', children: [
      { id: 'hobbies', label: 'Hobbies', href: routes.hobbies },
      { id: 'games', label: 'Favorite Games', href: routes.games },
    ],
  },
]

const home: MapNode = { id: 'home', label: 'Home', href: routes.home, children: zones }

function findActivePath(nodes: MapNode[], route: PortfolioRoute, hash: string): string[] {
  for (const node of nodes) {
    const children = node.children && findActivePath(node.children, route, hash)
    if (children?.length) return [node.id, ...children]
    if (node.href === route || node.href === route + hash) return [node.id]
  }
  return []
}

function getActivePath(route: PortfolioRoute, hash: string) {
  if (route === routes.home && (hash === '#projects' || hash === '#project-results')) {
    return ['home', 'lab', 'projects']
  }
  return findActivePath([home], route, hash)
}

type Stop = { node: MapNode; x: number; y: number; path?: string }

// Horizontal coordinates use a 300-unit grid. Vertical distances stay fixed
// so widening the panel gives labels more room without stretching the text.
function layoutMap(expanded: Set<string>, activeZone: string) {
  const [experience, lab, outside] = zones
  const stops: Stop[] = [
    { node: home, x: 150, y: 21 },
    { node: experience, x: 51, y: 88, path: 'M150 21 V55 H51 V88' },
    { node: lab, x: 150, y: 88, path: 'M150 21 V88' },
    { node: outside, x: 249, y: 88, path: 'M150 21 V55 H249 V88' },
  ]
  let y = 146
  function fork(parent: MapNode, origin: string) {
    if (!expanded.has(parent.id)) return
    const children = parent.children ?? []
    children.forEach((node, index) => {
      const x = index % 2 ? 222 : 78
      const row = y + Math.floor(index / 2) * 52
      stops.push({ node, x, y: row, path: `${origin} V${row} H${x}` })
    })
    y += Math.ceil(children.length / 2) * 52
  }

  // Keep the current zone closest to the hubs when browsing another zone.
  const ordered = [...zones].sort((a, b) => Number(b.id === activeZone) - Number(a.id === activeZone))
  for (const zone of ordered) {
    if (!expanded.has(zone.id)) continue
    if (zone === experience) {
      fork(zone, y === 146 ? 'M51 88 V119 H150' : `M51 88 V116 H5 V${y - 22} H150`)
      const work = zone.children![1]
      if (expanded.has(work.id)) {
        const analytics = work.children![0]
        stops.push({ node: analytics, x: 150, y, path: `M222 ${y - 52} V${y} H150` })
        const origin = `M150 ${y}`
        y += 52
        fork(analytics, origin)
      }
    } else if (zone === lab) {
      const projects = zone.children![0]
      stops.push({ node: projects, x: 150, y, path: `M150 88 V${y} H150` })
      const origin = `M150 ${y}`
      y += 52
      fork(projects, origin)
    } else {
      fork(zone, `M249 88 V116 H295 V${y - 24} H150`)
    }
  }
  return { stops, height: y - 12 }
}

function MapCanvas({ activePath }: { activePath: string[] }) {
  const [expanded, setExpanded] = useState(() => new Set(activePath))
  const { stops, height } = layoutMap(expanded, activePath[1])
  const canvas = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const panel = canvas.current?.parentElement
    const marker = canvas.current?.querySelector('.map-here')
    if (!panel || !marker) return
    const observer = new ResizeObserver(() => {
      if (!panel.clientHeight) return
      const bounds = panel.getBoundingClientRect()
      const bottom = marker.getBoundingClientRect().bottom
      if (bottom > bounds.bottom || bottom - 50 < bounds.top) {
        panel.scrollTop += bottom - bounds.bottom + 12
      }
    })
    observer.observe(panel)
    return () => observer.disconnect()
  }, [])

  function toggle(node: MapNode) {
    const next = new Set(expanded)
    if (next.has(node.id)) next.delete(node.id)
    else {
      next.add(node.id)
      if (node.id === 'lab') next.add('projects')
    }
    setExpanded(next)
  }

  return (
    <div ref={canvas} className="map-canvas" style={{ height }}>
      <svg aria-hidden="true" viewBox={`0 0 300 ${height}`} preserveAspectRatio="none">
        {stops.map(({ node, path }) => path && (
          <path key={node.id} d={path} className={activePath.includes(node.id) ? 'map-trail' : undefined} />
        ))}
      </svg>
      {stops.map(({ node, x, y }) => {
        const current = activePath.at(-1) === node.id
        const ancestor = !current && activePath.includes(node.id)
        const open = expanded.has(node.id)
        const control = {
          'aria-expanded': open,
          'aria-disabled': ancestor || undefined,
          onClick: () => { if (!ancestor) toggle(node) },
        }
        return (
          <div key={node.id} className="map-stop" data-zone={zones.includes(node) || undefined} data-current={current || undefined}
            data-ancestor={ancestor || undefined} style={{ left: `${x / 3}%`, top: y }}>
            {node.href ? (
              <Link to={node.href} aria-current={current ? 'page' : undefined}>{node.label}</Link>
            ) : node.children ? (
              <button type="button" {...control} aria-current={current ? 'location' : undefined}>
                {node.label} <span aria-hidden="true">{ancestor ? '' : open ? '−' : '+'}</span>
              </button>
            ) : (
              <span>{node.label}<small>Not published</small></span>
            )}
            {node !== home && node.href && node.children && !ancestor && (
              <button type="button" {...control} aria-label={`Toggle ${node.label}`}>{open ? '−' : '+'}</button>
            )}
            {current && (
              <>
                <svg className="minimap-pointer" aria-hidden="true" width="10" height="14" viewBox="0 0 10 14">
                  <path d="M0 0 10 7 0 14 3 7Z" />
                </svg>
                <small className="map-here">You are here</small>
              </>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function PortfolioMinimap({ route }: { route: PortfolioRoute }) {
  const [open, setOpen] = useState(false)
  const [large, setLarge] = useState(false)
  const { hash } = useLocation()
  // URL fragments are unavailable when generating the initial HTML.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const activePath = getActivePath(route, mounted ? hash : '')

  return (
    <aside className="portfolio-minimap" aria-label="Portfolio minimap" data-large={large}>
      <button type="button" className="minimap-mobile-toggle" aria-expanded={open}
        aria-controls="portfolio-map" onClick={() => setOpen(!open)}>Site map</button>
      <nav id="portfolio-map" aria-label="Site map" data-open={open}>
        <div className="map-toolbar">
          <span>Site map</span>
          <button type="button" aria-expanded={large} onClick={() => setLarge(!large)}>
            {large ? 'Compact' : 'Expand'}
          </button>
        </div>
        <MapCanvas key={activePath.join('/')} activePath={activePath} />
      </nav>
    </aside>
  )
}
