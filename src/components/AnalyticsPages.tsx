import { osAnalyticsContributions, osAnalyticsDiagram } from '../data/osAnalytics'
import type { OSAnalyticsContribution } from '../data/osAnalytics'
import { osAnalyticsName } from '../data/projects'
import { portfolioRoutes } from '../data/routes'
import BedrockDiagram from './diagram/BedrockDiagram'
import SystemDiagram from './diagram/SystemDiagram'
import TelemetryDiagram from './diagram/TelemetryDiagram'

export function OSAnalyticsPage() {
  return (
    <main className="portfolio-page">
      <nav aria-label="Portfolio"><a href={portfolioRoutes.home}>Portfolio home</a></nav>
      <header className="portfolio-page-intro">
        <h1 tabIndex={-1}>{osAnalyticsName}</h1>
        <p>We provide open-source web analytics for small development teams building with React. Our Go ingestion service receives telemetry requests and writes the events to Supabase PostgreSQL. Our Node.js backend uses Express.js to handle the rest of the application, including authentication and dashboard analytics.</p>
      </header>

      <section aria-labelledby="core-features-title" className="portfolio-page-intro">
        <h2 id="core-features-title">Core Features</h2>
        <ul>
          {osAnalyticsContributions.map(({ href, title }) => (
            <li key={href}><a className="portfolio-feature-link" href={href}>{title}</a></li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="architecture-title" className="portfolio-page-intro">
        <h2 id="architecture-title">System architecture</h2>
        <p>Select a component for details or to open its feature walkthrough.</p>
        <SystemDiagram data={osAnalyticsDiagram} />
      </section>
    </main>
  )
}

export function OSAnalyticsContributionPage({ contribution }: { contribution: OSAnalyticsContribution }) {
  return (
    <main className="portfolio-page">
      <nav aria-label="Portfolio">
        <a href={portfolioRoutes.home}>Portfolio home</a>
        <a href={portfolioRoutes['os-analytics']}>OS Analytics architecture</a>
      </nav>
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
        {contribution.href === portfolioRoutes['go-ingestion'] && <TelemetryDiagram />}
        {contribution.href === portfolioRoutes['bedrock-summarization'] && <BedrockDiagram />}
        {contribution.diagram && <SystemDiagram data={contribution.diagram} />}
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
