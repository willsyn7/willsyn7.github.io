import type { DiagramFlow, DiagramNode } from '../components/diagram/diagramTypes'
import type { OSAnalyticsContribution } from './osAnalytics'
import { portfolioRoutes } from './routes'

export const cacheNodes = {
  rollup: {
    title: 'Statistics rollup', subtitle: 'Supabase PostgreSQL', kind: 'storage',
    description: 'The database rollup supplies pre-aggregated referral, browser, and platform statistics for refresh.',
  },
  lambda: {
    title: 'AWS Lambda', subtitle: 'Refresh every 15 min', kind: 'compute',
    description: 'The scheduled Lambda reads the statistics rollup every 15 minutes and refreshes Redis for every client, including idle ones.',
  },
  redis: {
    title: 'Redis', subtitle: 'Time-bucketed cache', kind: 'storage',
    description: 'Stores pre-aggregated analytics in time buckets such as hourly and daily. The dashboard API uses Redis for cache hits and falls back to Supabase PostgreSQL on a miss.',
  },
} satisfies Record<string, DiagramNode>

export const cacheRefreshFlow: DiagramFlow = {
  title: 'Cache refresh',
  description: 'Every 15 minutes, a scheduled Lambda reads the database statistics rollup and refreshes Redis for every client.',
  stages: [{ nodes: ['rollup'] }, { nodes: ['lambda'] }, { nodes: ['redis'] }],
  connections: [
    { from: 'rollup', to: 'lambda', label: ['Rolled-up', 'statistics'] },
    { from: 'lambda', to: 'redis', label: ['Refresh cache'] },
  ],
}

export const redisCaching: OSAnalyticsContribution = {
  title: 'Redis caching',
  href: portfolioRoutes['redis-caching'],
  summary: 'Pre-aggregated, time-bucketed analytics move repeated dashboard reads off live PostgreSQL queries.',
  problem: 'Each dashboard load ran expensive PostgreSQL aggregations over telemetry to calculate referral, browser, and platform statistics. The telemetry table was write-heavy, and adding indexes would add write overhead while leaving the repeated aggregation work.',
  solution: 'I chose managed Redis to keep the cache independent from AWS. I stored pre-aggregated statistics in hourly, daily, and other time buckets. A scheduled Lambda read a statistics rollup from Supabase PostgreSQL and refreshed the cache every 15 minutes. The API read cached statistics from Redis and ran the SQL aggregation on a cache miss.',
  result: 'Cached dashboard loads were faster and reduced database load. Monitoring later showed that the refresh job was still processing idle clients. The next steps are materialized views to reduce aggregation work and activity-based refresh to skip idle clients.',
  diagram: {
    nodes: {
      ...cacheNodes,
      api: {
        title: 'Dashboard API', subtitle: 'Node.js / Express', kind: 'compute',
        description: 'Looks up the requested analytics time bucket in Redis and returns cached statistics on a hit.',
      },
      postgres: {
        title: 'Supabase', subtitle: 'PostgreSQL', kind: 'storage',
        description: 'Runs the analytics aggregation when the requested statistics are missing from Redis.',
      },
    },
    flows: [
      {
        title: 'Read path',
        description: 'The API checks Redis first. A cache miss falls back to SQL aggregation in Supabase PostgreSQL.',
        stages: [{ nodes: ['api'] }, { nodes: ['redis', 'postgres'] }],
        connections: [
          { from: 'api', to: 'redis', label: ['Look up', 'time bucket'] },
          { from: 'api', to: 'postgres', label: ['Aggregate', 'on cache miss'] },
        ],
      },
      cacheRefreshFlow,
    ],
  },
}

export const redisObservability: OSAnalyticsContribution = {
  title: 'Redis monitoring and alerts',
  href: portfolioRoutes['redis-observability'],
  summary: 'Prometheus and Grafana combine Redis server metrics with cache hit rates by analytics time bucket.',
  problem: 'A spike in cache misses sends dashboard reads back to expensive SQL aggregations in Supabase, and a cache near its memory limit can evict useful data. I started with Redis so I could catch those problems early and use the same monitoring stack across Redis, Supabase, and AWS.',
  solution: 'I configured Prometheus to scrape the Upstash metrics endpoint and instrumented the cache client. I tracked hit rate, miss rate, request volume, evictions, memory usage versus its limit, CPU, and latency. The client metrics broke out hit rates by time bucket, such as hourly or daily. I built Grafana dashboards and configured alerts for sustained miss-rate increases and high memory usage. Alertmanager sends notifications to a Lambda that formats the message and emails the team.',
  result: 'The dashboards showed that the 15-minute refresh was processing idle clients, consuming Lambda compute, Redis writes and memory, and Supabase reads. We’re moving toward materialized views for the aggregation and activity-based refresh to skip idle clients. The notification Lambda also leaves room for future Slack or paging integrations without changing the alert rules.',
  diagram: {
    nodes: {
      upstash: {
        title: 'Upstash endpoint', subtitle: 'Redis server metrics', kind: 'application',
        description: 'Prometheus scrapes the Upstash metrics endpoint for the Redis server’s view of cache activity and resource usage.',
      },
      client: {
        title: 'Cache client', subtitle: 'Application metrics', kind: 'application',
        description: 'The instrumented client measures cache hit rates by analytics time bucket, including hourly and daily buckets.',
      },
      prometheus: {
        title: 'Prometheus', subtitle: 'Metrics and alerts', kind: 'compute',
        description: 'Collects metrics from the Upstash endpoint and the cache client. Alerts cover sustained miss-rate increases and high memory usage.',
      },
      grafana: {
        title: 'Grafana', subtitle: 'Cache dashboards', kind: 'application',
        description: 'Queries Prometheus to display cache behavior, including hit rates by time bucket and Redis memory usage.',
      },
      alertmanager: {
        title: 'Alertmanager', kind: 'application',
        description: 'Routes firing cache alerts to the notification Lambda.',
      },
      notify: {
        title: 'AWS Lambda', subtitle: 'Alert notification', kind: 'compute',
        description: 'Formats the alert and emails the team. Future notification destinations can be added here.',
      },
      team: {
        title: 'Engineering team', subtitle: 'Email', kind: 'actor',
        description: 'Receives the formatted cache alert by email.',
      },
    },
    flows: [
      {
        title: 'Cache metrics',
        description: 'Prometheus collects Redis server metrics and cache-client metrics. Grafana queries Prometheus to display both views.',
        stages: [{ nodes: ['upstash', 'client'] }, { nodes: ['prometheus'] }, { nodes: ['grafana'] }],
        connections: [
          { from: 'upstash', to: 'prometheus', label: ['Redis server', 'metrics'] },
          { from: 'client', to: 'prometheus', label: ['Hit rates', 'by time bucket'] },
          { from: 'prometheus', to: 'grafana', label: ['Metrics data'] },
        ],
      },
      {
        title: 'Cache alerts',
        description: 'Sustained miss-rate increases or high Redis memory usage trigger an email notification.',
        stages: [{ nodes: ['prometheus'] }, { nodes: ['alertmanager'] }, { nodes: ['notify'] }, { nodes: ['team'] }],
        connections: [
          { from: 'prometheus', to: 'alertmanager', label: ['Firing alert'] },
          { from: 'alertmanager', to: 'notify', label: ['Notify Lambda'] },
          { from: 'notify', to: 'team', label: ['Email alert'] },
        ],
      },
    ],
  },
}
