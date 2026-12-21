import type { DiagramData, DiagramNode } from '../components/diagram/diagramTypes'
import { authenticationMiddleware } from './osAnalyticsAuth'
import { cacheRefreshFlow, cacheNodes, redisCaching, redisObservability } from './osAnalyticsRedis'
import { portfolioRoutes } from './routes'

export interface OSAnalyticsContribution {
  title: string
  href: string
  summary: string
  problem: string
  solution: string
  result?: string
  diagram?: DiagramData
  sequence?: [direction: string, description: string][]
  implementation?: {
    stages: { title: string; description: string }[]
    tradeoff: string
  }
}

const ingestionStages = {
  validation: {
    title: 'JSON validation', subtitle: 'Go net/http', kind: 'compute',
    description: 'I validated browser SDK payloads at the HTTP boundary before creating a job. Pointer fields such as *float64 distinguish a missing coordinate from a valid zero: a missing coordinate is nil, while a zero coordinate is present. Malformed JSON and requests missing required fields receive 422 Unprocessable Entity.',
  },
  queue: {
    title: 'Buffered job queue', subtitle: 'Go channel', kind: 'compute',
    description: 'I converted each valid payload into a TelemetryJob and enqueued it on a buffered Go channel. The handler returns 202 Accepted as soon as the job is queued, before it is written to the database. The bounded buffer absorbs bursts and provides backpressure when workers fall behind.',
  },
  workers: {
    title: 'Worker pool', subtitle: 'Goroutines', kind: 'compute',
    description: 'A configurable pool of goroutines consumes jobs from the channel. Each worker owns its own batch, so batch assembly does not need a shared lock. A worker flushes to PostgreSQL when it reaches BATCH_SIZE or BATCH_FLUSH_INTERVAL. I used a WaitGroup to track worker completion.',
  },
} satisfies Record<string, DiagramNode>

const goIngestion: OSAnalyticsContribution = {
  title: 'Go data ingestion',
  href: portfolioRoutes['go-ingestion'],
  summary: 'Two load-balanced Go replicas on AWS EC2 validate SDK events and write batches to shared Supabase PostgreSQL. Each replica runs its own buffered channel and worker pool.',
  problem: 'React sites needed to capture interaction events for the analytics dashboard. Event intake had to continue while the service wrote those events to the database.',
  solution: 'I separated HTTP request handling from database persistence. The handler validates and queues events, and a worker pool writes batches to PostgreSQL. Each batch covers multiple events, reducing database round trips.',
  implementation: {
    stages: [ingestionStages.validation, ingestionStages.queue, ingestionStages.workers],
    tradeoff: 'I considered Kafka for queueing. A buffered channel gave our small team backpressure within the Go service and kept us from having to operate a separate broker.',
  },
  result: 'Migrating the legacy Node.js ingestion service to Go reduced peak request latency by 23%. The two EC2 replicas handle approximately 5 million telemetry events per month across 300–500 active client applications. Application-specific metrics expose worker utilization, queue saturation, and backpressure.',
}

const summarizationNodes = {
  statistics: {
    title: 'Statistics table', subtitle: 'Analytics aggregates', kind: 'storage',
    description: 'Supplies averages and column sums from web analytics, browser data, telemetry, and referral data.',
  },
  preparation: {
    title: 'Payload preparation', subtitle: 'Validate JSON and compress', kind: 'compute',
    description: 'Validates the JSON payload and compresses the analytics statistics before sending them to Amazon Bedrock.',
  },
  bedrock: {
    title: 'Amazon Bedrock', kind: 'application',
    description: 'Receives the prepared statistics and generates a summary in a fixed structure.',
  },
  summary: {
    title: 'Structured summary', kind: 'annotation',
    description: 'The generated summary follows a fixed structure so the output is consistent across requests.',
  },
} satisfies Record<string, DiagramNode>

const summarizationFlow: DiagramData['flows'][number] = {
  title: 'AI summarization',
  description: 'The flow uses web analytics, browser data, telemetry, and referral data.',
  stages: [{ nodes: ['statistics'] }, { nodes: ['preparation'] }, { nodes: ['bedrock'] }, { nodes: ['summary'] }],
  connections: [
    { from: 'statistics', to: 'preparation', label: ['Averages and', 'column sums'] },
    { from: 'preparation', to: 'bedrock', label: ['Compressed', 'statistics'] },
    { from: 'bedrock', to: 'summary', label: ['Generate', 'summary'] },
  ],
}

const bedrockSummarization: OSAnalyticsContribution = {
  title: 'AWS Bedrock summarization',
  href: portfolioRoutes['bedrock-summarization'],
  summary: 'Amazon Bedrock turns web analytics, browser data, telemetry, and referral data into a fixed-structure summary.',
  problem: 'Developers needed a consistent way to interpret statistics across multiple sources of analytics data.',
  solution: 'I integrated Amazon Bedrock to automate telemetry summaries. The public controller queries PostgreSQL for click counts and average coordinates, builds a prompt, and invokes Amazon Titan Text Premier through the AWS SDK InvokeModelCommand. It loads encrypted per-user AWS credentials server-side and parses the Bedrock response as JSON. The walkthrough below shows the proposed production design for workload credentials and deeper validation.',
  result: 'Automating telemetry analysis reduced manual development hours by a reported 22%. The proposed design adds scoped workload permissions and checks generated claims against the original aggregates before delivery.',
}

export const osAnalyticsContributions = [
  goIngestion, bedrockSummarization, redisCaching, redisObservability, authenticationMiddleware,
]

export const osAnalyticsDiagram: DiagramData = {
  nodes: {
    ...cacheNodes,
    website: {
      title: 'Customer website', subtitle: 'React frontend', kind: 'application',
      description: 'The customer’s React website sends analytics events to the Go ingestion service.',
    },
    ingestionBalancer: {
      title: 'Load balancer', kind: 'compute',
      description: 'Routes telemetry requests to healthy Go ingestion replicas.',
    },
    ingestion: {
      title: goIngestion.title, subtitle: 'Two EC2 replicas', kind: 'compute',
      description: goIngestion.summary, href: goIngestion.href,
    },
    postgres: {
      title: 'Supabase', subtitle: 'PostgreSQL', kind: 'storage',
      description: 'Supabase PostgreSQL receives events from the Go service. The REST API runs analytics queries here when Redis misses.',
    },
    developer: {
      title: 'Customer developer', kind: 'actor',
      description: 'A customer developer opens the dashboard to view analytics.',
    },
    dashboard: {
      title: 'React dashboard', subtitle: 'AWS S3', kind: 'application',
      description: 'The React dashboard is hosted on AWS S3. It sends read requests to the AWS load balancer to fetch analytics.',
    },
    balancer: {
      title: 'AWS load balancer', kind: 'compute',
      description: 'Forwards each dashboard read to one of two EC2 instances running the same Node.js / Express API.',
    },
    api1: {
      title: 'API replica 1', subtitle: 'AWS EC2', kind: 'compute',
      description: 'Runs the Node.js / Express REST API. Reads cached statistics from Redis and queries Supabase PostgreSQL on a miss.',
    },
    api2: {
      title: 'API replica 2', subtitle: 'AWS EC2', kind: 'compute',
      description: 'Runs the same Node.js / Express REST API. This instance can handle the same dashboard reads as replica 1.',
    },
    redis: { ...cacheNodes.redis, href: redisCaching.href },
    ...summarizationNodes,
    bedrock: { ...summarizationNodes.bedrock, href: bedrockSummarization.href },
    grafana: {
      title: 'Grafana', subtitle: 'Metrics dashboards', kind: 'application',
      description: 'Queries Prometheus to display metrics dashboards.',
    },
    prometheus: {
      title: 'Prometheus', subtitle: 'Metrics collection', kind: 'compute',
      description: 'Collects metrics across the stack. The collection mechanism for individual services is unspecified.',
    },
    coverage: {
      title: 'Stack coverage', kind: 'annotation',
      description: 'Coverage spans the website, dashboard, ingestion service, load balancer, API replicas, Lambda, Supabase PostgreSQL, and Redis. Individual collection mechanisms are unspecified.',
    },
  },
  flows: [
    {
      title: 'Event ingestion',
      description: 'A load balancer routes SDK events to two Go replicas. Each validates JSON, queues events independently, and writes batches to shared Supabase PostgreSQL.',
      stages: [{ nodes: ['website'] }, { nodes: ['ingestionBalancer'] }, { nodes: ['ingestion'] }, { nodes: ['postgres'] }],
      connections: [
        { from: 'website', to: 'ingestionBalancer', label: ['Send events'] },
        { from: 'ingestionBalancer', to: 'ingestion', label: ['Route request'] },
        { from: 'ingestion', to: 'postgres', label: ['Batch writes'] },
      ],
    },
    {
      title: 'Dashboard reads',
      description: 'The AWS load balancer forwards each dashboard read to one EC2 API instance. The API checks Redis first. On a cache miss, it runs the aggregation in Supabase PostgreSQL. The API returns the results to the dashboard.',
      stages: [
        { nodes: ['developer'] }, { nodes: ['dashboard'] }, { nodes: ['balancer'] },
        {
          nodes: ['api1', 'api2'],
          group: { id: 'api', title: 'Node.js / Express REST API', subtitle: 'One instance handles each read' },
        },
        { nodes: ['redis', 'postgres'] },
      ],
      connections: [
        { from: 'developer', to: 'dashboard', label: ['Open', 'dashboard'] },
        { from: 'dashboard', to: 'balancer', label: ['Analytics', 'read'] },
        { from: 'balancer', to: 'api', label: ['Forward', 'read request'] },
        { from: 'api', to: 'redis', label: ['Read cached', 'statistics'] },
        { from: 'api', to: 'postgres', label: ['Aggregate', 'on cache miss'] },
      ],
    },
    cacheRefreshFlow,
    summarizationFlow,
    {
      title: 'Observability',
      description: 'Prometheus collects metrics across the stack. Grafana queries Prometheus for its dashboards.',
      stages: [{ nodes: ['grafana'] }, { nodes: ['prometheus'] }, { nodes: ['coverage'] }],
      connections: [
        { from: 'grafana', to: 'prometheus', label: ['Query metrics'] },
        { from: 'prometheus', to: 'coverage', label: ['Collect metrics'] },
      ],
    },
  ],
}
