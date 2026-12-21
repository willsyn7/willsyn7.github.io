import { osAnalyticsContributions, osAnalyticsDiagram } from '../data/osAnalytics'
import type { OSAnalyticsContribution } from '../data/osAnalytics'
import { osAnalyticsName } from '../data/projects'
import { getFeatureDiagram } from '../data/portfolioPages'
import { diagramAnchors, portfolioRoutes } from '../data/routes'
import BedrockDiagram from './diagram/BedrockDiagram'
import SystemDiagram from './diagram/SystemDiagram'
import TelemetryDiagram from './diagram/TelemetryDiagram'

export function OSAnalyticsPage() {
  return (
    <main className="portfolio-page">
      <div className="portfolio-overview">
        <div className="overview-columns">
          <header className="portfolio-page-intro">
            <h1 tabIndex={-1}>{osAnalyticsName}</h1>
            <p>We provide open-source web analytics for small development teams building with React. Our Go ingestion service receives telemetry requests and writes the events to Supabase PostgreSQL. Our Node.js backend uses Express.js to handle the rest of the application, including authentication and dashboard analytics.</p>
          </header>

          <section aria-labelledby="core-features-title" className="overview-aside portfolio-page-intro">
            <h2 id="core-features-title">Core Features</h2>
            <ul>
              {osAnalyticsContributions.map(({ href, title }) => (
                <li key={href}><a className="portfolio-feature-link" href={href}>{title}</a></li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section id={diagramAnchors.system} aria-labelledby="architecture-title" className="portfolio-page-intro diagram-anchor" tabIndex={-1}>
        <h2 id="architecture-title">System architecture</h2>
        <p><strong>Event ingestion.</strong> The browser SDK sends telemetry through a load balancer to two Go ingestion instances on AWS EC2. Each instance validates and queues events independently, then writes batches to shared Supabase PostgreSQL. The Go ingestion node opens the <a href={portfolioRoutes['go-ingestion']}>Go data ingestion walkthrough</a>.</p>
        <p><strong>Dashboard requests.</strong> The React dashboard is hosted on AWS S3 and sends read requests through an AWS load balancer to one of two Node.js and Express API replicas. The API reads cached statistics from Redis and falls back to PostgreSQL aggregation on a cache miss. The Redis node opens the <a href={portfolioRoutes['redis-caching']}>Redis caching walkthrough</a>.</p>
        <p><strong>Summaries and monitoring.</strong> The Amazon Bedrock node opens the <a href={portfolioRoutes['bedrock-summarization']}>AI summarization walkthrough</a>. Prometheus collects metrics and Grafana displays them. The <a href={portfolioRoutes['redis-observability']}>Redis monitoring</a> and <a href={portfolioRoutes['authentication-middleware']}>authentication middleware</a> walkthroughs are also available from Core Features.</p>
        <SystemDiagram data={osAnalyticsDiagram} />
      </section>
    </main>
  )
}

export function OSAnalyticsContributionPage({ contribution }: { contribution: OSAnalyticsContribution }) {
  const diagram = getFeatureDiagram(contribution)
  return (
    <main className="portfolio-page">
      <header className="portfolio-page-intro">
        <h1 tabIndex={-1}>{contribution.title}</h1>
        <p>{contribution.summary}</p>
      </header>
      <section className="portfolio-page-intro">
        <h2>Problem</h2>
        <p>{contribution.problem}</p>
      </section>
      <section className="portfolio-page-intro">
        <h2>Solution</h2>
        <p>{contribution.solution}</p>
        {diagram && (
          <div id={diagramAnchors.feature} className="diagram-anchor" tabIndex={-1}>
            {diagram === 'telemetry' ? <TelemetryDiagram />
              : diagram === 'bedrock' ? <BedrockDiagram />
                : <SystemDiagram data={diagram} />}
          </div>
        )}
        {contribution.sequence && (
          <section className="portfolio-page-intro" aria-label="Authentication flow">
            <h3>Authentication flow</h3>
            <ol className="contribution-stages">
              {contribution.sequence.map(([direction, description]) => (
                <li key={description}>
                  <strong>{direction}</strong>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </section>
        )}
        {contribution.implementation && (
          <>
            <ol className="contribution-stages">
              {contribution.implementation.stages.map(({ title, description }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
            <h3>Queue choice</h3>
            <p>{contribution.implementation.tradeoff}</p>
          </>
        )}
      </section>
      {contribution.result && (
        <section className="portfolio-page-intro">
          <h2>Result</h2>
          <p>{contribution.result}</p>
        </section>
      )}
    </main>
  )
}
