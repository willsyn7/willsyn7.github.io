import Sidebar from './components/Sidebar'
import ExperienceTimeline from './components/ExperienceTimeline'
import ProjectsSection from './components/ProjectsSection'
import About from './components/About'
import { OSAnalyticsContributionPage, OSAnalyticsPage } from './components/AnalyticsPages'
import { DocumentationPage, TerminalDock, TerminalPage } from './components/TerminalPages'
import { EducationPage, PersonalProjectPage } from './components/ProfilePages'
import { findContribution, findPersonalProject } from './data/portfolioPages'
import { portfolioRoutes } from './data/routes'
import type { PortfolioRoute } from './data/routes'

function PortfolioPage({ route }: { route: PortfolioRoute }) {
  const contribution = findContribution(route)
  if (contribution) return <OSAnalyticsContributionPage contribution={contribution} />
  const project = findPersonalProject(route)
  if (project) return <PersonalProjectPage project={project} />
  if (route === portfolioRoutes['os-analytics']) return <OSAnalyticsPage />
  if (route === portfolioRoutes.terminal) return <TerminalPage />
  if (route === portfolioRoutes.documentation) return <DocumentationPage />
  if (route === portfolioRoutes.education) return <EducationPage />
  if (route === portfolioRoutes.projects) return <main className="portfolio-page"><ProjectsSection personalOnly /></main>

  return (
    <main>
      <About />
      <ExperienceTimeline />
      <ProjectsSection />
    </main>
  )
}

export default function App({ route }: { route: PortfolioRoute }) {
  return (
    <div className="portfolio-shell">
      <div className="portfolio-workspace">
        <div className="portfolio-layout">
          <Sidebar route={route} />
          <PortfolioPage route={route} />
        </div>
      </div>
      <TerminalDock openInitially={route === portfolioRoutes.terminal} />
    </div>
  )
}
