import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router'
import Sidebar from './components/Sidebar'
import PortfolioMinimap from './components/PortfolioMinimap'
import ExperienceTimeline from './components/ExperienceTimeline'
import ProjectsSection from './components/ProjectsSection'
import About from './components/About'
import { OSAnalyticsContributionPage, OSAnalyticsPage } from './components/AnalyticsPages'
import { DocumentationPage, TerminalDock, TerminalPage } from './components/TerminalPages'
import { EducationPage, FavoriteGamesPage, HobbiesPage, PersonalProjectPage } from './components/ProfilePages'
import { findContribution, findPersonalProject, getPortfolioMetadata, matchPortfolioRoute } from './data/portfolioPages'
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
  if (route === portfolioRoutes.hobbies) return <HobbiesPage />
  if (route === portfolioRoutes.games) return <FavoriteGamesPage />
  if (route === portfolioRoutes.education) return <EducationPage />
  if (route === portfolioRoutes.projects) return <main className="portfolio-page"><ProjectsSection personalOnly /></main>

  return (
    <main>
      <div className="home-profile">
        <About />
        <ExperienceTimeline />
      </div>
      <ProjectsSection />
    </main>
  )
}

export default function App() {
  const location = useLocation()
  const navigation = useNavigationType()
  const route = matchPortfolioRoute(location.pathname) ?? portfolioRoutes.home
  const workspace = useRef<HTMLDivElement>(null)
  const positions = useRef(new Map<string, number>())
  const previous = useRef(location)

  useLayoutEffect(() => {
    const metadata = getPortfolioMetadata(route)
    document.title = metadata.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', metadata.description)
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', new URL(route, document.baseURI).href)

    const pane = workspace.current!
    const main = pane.querySelector('main')!
    const mobile = window.matchMedia('(max-width: 820px)').matches
    const scroller = mobile ? pane : main
    const anchor = document.getElementById(location.hash.slice(1))
    const saved = navigation === 'POP' ? positions.current.get(location.key) : undefined
    const changedPage = previous.current.pathname !== location.pathname
    previous.current = location

    if (saved !== undefined) scroller.scrollTop = saved
    else if (anchor) anchor.scrollIntoView()
    else if (changedPage) {
      if (mobile) main.scrollIntoView()
      else main.scrollTop = 0
    }

    if ((changedPage || anchor) && !document.activeElement?.closest('.terminal-dock')) {
      const target = anchor ?? main
      target.tabIndex = -1
      target.focus({ preventScroll: true })
    }
  }, [location, navigation, route])

  return (
    <div className="portfolio-shell">
      <div className="portfolio-workspace" ref={workspace} onScrollCapture={(event) => {
        const target = event.target
        if (target instanceof HTMLElement && (target === workspace.current || target.tagName === 'MAIN')) {
          positions.current.set(location.key, target.scrollTop)
        }
      }}>
        <div className="portfolio-layout">
          <Sidebar route={route} />
          <PortfolioMinimap route={route} />
          <PortfolioPage key={route} route={route} />
        </div>
      </div>
      <TerminalDock openInitially={route === portfolioRoutes.terminal} />
    </div>
  )
}
