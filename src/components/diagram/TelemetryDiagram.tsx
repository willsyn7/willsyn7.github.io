import { line } from 'd3-shape'
import { useId, useState } from 'react'
import './telemetryDiagram.css'

const scenarios = [
  { name: 'Normal ingestion', note: 'Both instances accept requests and persist batches to PostgreSQL.', depth: [18, 21], workers: [3, 4], write: 32 },
  { name: 'Traffic spike', note: 'More requests arrive, increasing queue depth and worker utilization across both instances.', depth: [74, 81], workers: [7, 8], write: 36 },
  { name: 'Slow database writes', note: 'Workers spend longer on writes, the queues fill, and enqueue backpressure increases.', depth: [100, 100], workers: [8, 8], write: 480 },
  { name: 'Instance unavailable', note: 'The load balancer routes new requests to the remaining healthy instance.', depth: [62, null], workers: [7, null], write: 39 },
]

const metrics = [
  ['HTTP endpoint', 'Incoming request rate, request duration (P50/P95/P99), HTTP error rate, telemetry events received.'],
  ['Buffered channel', 'Current depth, maximum capacity, saturation, enqueue wait time, rejected events if applicable.'],
  ['Worker pool', 'Active and configured workers, utilization, processing duration, events processed per second, failed operations.'],
  ['PostgreSQL persistence', 'Write latency, successful and failed writes, connection pool utilization, events persisted.'],
  ['EC2 and Go runtime', 'CPU, memory, active goroutines, heap allocation, garbage collection duration.'],
] as const

type Point = [number, number]
type Traffic = 'http' | 'async' | 'write' | 'monitor'
const path = line<Point>()
const colors: Record<Traffic, string> = { http: '#a1c8ff', async: '#d2ed98', write: '#ffc582', monitor: '#d4aefb' }

export default function TelemetryDiagram() {
  const [selected, setSelected] = useState(0)
  const scenario = scenarios[selected]
  const id = useId()
  const edge = (kind: Traffic, points: Point[]) => (
    <path d={path(points) ?? undefined} className={`telemetry-edge telemetry-${kind}`}
      stroke={colors[kind]} markerEnd={`url(#${id}-${kind})`} />
  )
  const card = (x: number, y: number, width: number, title: string, subtitle: string, metric?: number) => (
    <g className="telemetry-card">
      <rect x={x} y={y} width={width} height="58" rx="8" />
      <text x={x + width / 2} y={y + 23}>{title}</text>
      <text className="telemetry-detail" x={x + width / 2} y={y + 43}>{subtitle}</text>
      {metric !== undefined && <title>{metrics[metric][1]}</title>}
    </g>
  )
  return (
    <section className="telemetry" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}>Go telemetry ingestion architecture</h3>
      <div className="telemetry-controls" role="group" aria-label="Simulated scenarios">
        {scenarios.map(({ name }, index) => (
          <button key={name} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}>{name}</button>
        ))}
      </div>
      <p role="status"><strong>Simulation.</strong> {scenario.note} PostgreSQL write latency: {scenario.write} ms.</p>
      <div className="telemetry-scroll" tabIndex={0} role="region" aria-label="Scrollable telemetry architecture diagram">
        <svg viewBox="0 0 1190 718" role="img" aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`}>
          <desc id={`${id}-description`}>Client SDK traffic goes through a load balancer to healthy Go replicas. Each endpoint responds independently of its in-memory queue, worker pool, and shared database writes. Prometheus scrapes both replicas and their host exporters. Grafana queries Prometheus, which sends alerts through Alertmanager to Slack and SMS.</desc>
          <defs>{Object.entries(colors).map(([kind, color]) => (
            <marker key={kind} id={`${id}-${kind}`} viewBox="0 0 8 8" refX="8" refY="4" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 0 L8 4 L0 8 Z" fill={color} />
            </marker>
          ))}</defs>
          <rect className="telemetry-container" x="18" y="485" width="1154" height="216" rx="12" />
          {scenario.depth.map((depth, index) => {
            const y = 55 + index * 200
            const online = depth !== null
            const workers = scenario.workers[index]
            return (
              <g key={index} opacity={online ? 1 : 0.55}>
                <rect className="telemetry-container" x="310" y={y} width="600" height="183" rx="12" />
                <text className="telemetry-heading" x="327" y={y + 24}>AWS EC2 {index + 1} · {online ? 'Go ingestion service' : 'Unavailable'}</text>
                {online && edge('http', [[285, 223], [300, 223], [300, y + 83], [330, y + 83]])}
                {online && edge('http', [[330, y + 70], [320, y + 70], [320, y + 39], [78, y + 39], [78, index === 0 ? 194 : 252]])}
                <text className="telemetry-detail" x="142" y={y + 33}>{online ? 'HTTP response · 202 / 422' : 'No traffic routed'}</text>
                {card(330, y + 54, 160, 'HTTP endpoint', 'Go net/http · validate JSON', 0)}
                {card(530, y + 54, 155, 'Buffered channel', online ? `${depth}/100 queued · ${depth}%` : 'Offline', 1)}
                {card(725, y + 54, 165, 'Goroutine worker pool', online ? `${workers}/8 active workers` : 'Offline', 2)}
                {online && edge('async', [[490, y + 83], [530, y + 83]])}
                {online && edge('async', [[685, y + 83], [725, y + 83]])}
                {online && edge('write', [[890, y + 83], [955, y + 83], [955, 223], [1000, 223]])}
                {card(380, y + 118, 135, '/metrics', 'Go application', 4)}
                {card(640, y + 118, 160, 'Host metrics exporter', 'EC2 infrastructure', 4)}
              </g>
            )
          })}
          {edge('http', [[150, 223], [165, 223]])}
          {card(20, 194, 130, 'Client applications', 'Telemetry SDK')}
          {card(165, 194, 120, 'Load balancer', 'Healthy targets')}
          {card(1000, 194, 170, 'Shared PostgreSQL', `Supabase · ${scenario.write} ms write`, 3)}
          <text className="telemetry-detail" x="978" y="181">Batch writes</text>
          <text className="telemetry-heading" x="35" y="513">Observability</text>
          {[0, 1].map((index) => (
            <g key={index} opacity={scenario.depth[index] === null ? 0.4 : 1}>
              {edge('monitor', [[340, 556], [index === 0 ? 305 : 350, 530], [index === 0 ? 305 : 350, 245 + index * 200], [447, 245 + index * 200], [447, 231 + index * 200]])}
              {edge('monitor', [[440, 556], [index === 0 ? 920 : 845, 530], [index === 0 ? 920 : 845, 245 + index * 200], [720, 245 + index * 200], [720, 231 + index * 200]])}
            </g>
          ))}
          {card(40, 556, 150, 'Grafana', 'Dashboards')}
          {card(300, 556, 180, 'Prometheus', 'Scrapes and evaluates rules')}
          {card(590, 556, 165, 'Alertmanager', 'Routes notifications')}
          {card(880, 540, 135, 'Slack', 'Alert notification')}
          {card(880, 622, 135, 'SMS', 'Alert notification')}
          {edge('monitor', [[190, 585], [300, 585]])}
          {edge('monitor', [[480, 585], [590, 585]])}
          {edge('monitor', [[755, 585], [820, 585], [820, 569], [880, 569]])}
          {edge('monitor', [[755, 585], [820, 585], [820, 651], [880, 651]])}
          <text className="telemetry-detail" x="245" y="574">Query metrics</text>
          <text className="telemetry-detail" x="535" y="574">Firing alert</text>
        </svg>
      </div>
      <ul className="telemetry-legend" aria-label="Traffic types">
        {([['http', 'HTTP request / response'], ['async', 'Asynchronous processing'], ['write', 'Database writes'], ['monitor', 'Monitoring traffic']] as const).map(([type, label]) => (
          <li key={type}><span style={{ color: colors[type] }}>→</span> {label}</li>
        ))}
      </ul>
      <p>Each queue is bounded and in memory. Acceptance does not guarantee durable storage. If the queue fills, enqueueing encounters backpressure.</p>
      <p>Simulated readings: EC2 1 has {scenario.depth[0]}/100 queued and {scenario.workers[0]}/8 workers active. {scenario.depth[1] === null ? 'EC2 2 is unavailable.' : `EC2 2 has ${scenario.depth[1]}/100 queued and ${scenario.workers[1]}/8 workers active.`}</p>
      <h3>Metrics by component</h3>
      <dl className="telemetry-metrics">
        {metrics.map(([title, description]) => <div key={title}><dt>{title}</dt><dd>{description}</dd></div>)}
      </dl>
    </section>
  )
}
