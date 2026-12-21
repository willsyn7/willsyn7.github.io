import { useEffect, useSyncExternalStore } from 'react'
import Header from './components/Header'
import ExperienceTimeline from './components/ExperienceTimeline'
import ProjectsSection from './components/ProjectsSection'
import About from './components/About'
import { OSAnalyticsContributionPage, OSAnalyticsPage } from './components/AnalyticsPages'
import { osAnalyticsContributions } from './data/osAnalytics'
import { osAnalyticsName } from './data/projects'
import { portfolioRoutes } from './data/routes'

function subscribeToRouteChange(callback: () => void) {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}

function getRoute() {
  return window.location.hash
}

function App() {
  const route = useSyncExternalStore(subscribeToRouteChange, getRoute)
  const onOSAnalytics = route === portfolioRoutes['os-analytics']
  const contribution = osAnalyticsContributions.find(({ href }) => href === route)

  useEffect(() => {
    const pageTitle = contribution?.title ?? (onOSAnalytics ? osAnalyticsName : undefined)
    document.title = pageTitle ? `${pageTitle} | Saw Yan Naing` : 'Saw Yan Naing | Portfolio'
    if (route === portfolioRoutes.home || onOSAnalytics || contribution) {
      window.scrollTo(0, 0)
      document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
    }
  }, [route, onOSAnalytics, contribution])

  if (onOSAnalytics || contribution) {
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
