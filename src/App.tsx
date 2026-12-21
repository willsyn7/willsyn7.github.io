import Header from './components/Header'
import ExperienceTimeline from './components/ExperienceTimeline'
import ProjectsSection from './components/ProjectsSection'
import About from './components/About'
import { OSAnalyticsContributionPage, OSAnalyticsPage } from './components/AnalyticsPages'
import { findContribution } from './data/portfolioPages'
import { portfolioRoutes } from './data/routes'
import type { PortfolioRoute } from './data/routes'

function App({ route }: { route: PortfolioRoute }) {
  const contribution = findContribution(route)
  if (route === portfolioRoutes['os-analytics'] || contribution) {
    return (
      <div className="content">
        {contribution ? <OSAnalyticsContributionPage contribution={contribution} /> : <OSAnalyticsPage />}
      </div>
    )
  }

  return (
    <div className="content">
      <Header />
      <main>
        <About />
        <ExperienceTimeline />
        <ProjectsSection />
      </main>
    </div>
  )
}

export default App
