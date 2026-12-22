import { Link } from 'react-router'
import { useEffect, useRef } from 'react'
import SocialLinks from './SocialLinks'
import SkillButtons from './SkillButtons'
import { portfolioRoutes } from '../data/routes'
import type { PortfolioRoute } from '../data/routes'
import profilePhoto from '../../71RP-kGPKoL._AC_UF894,1000_QL80_.jpg'

export default function Sidebar({ route }: { route: PortfolioRoute }) {
  const home = route === portfolioRoutes.home
  const controls = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const menu = controls.current
    if (!menu) return
    const narrow = window.matchMedia('(max-width: 820px)')
    const sync = () => { menu.open = !narrow.matches }
    sync()
    narrow.addEventListener('change', sync)
    return () => narrow.removeEventListener('change', sync)
  }, [])

  return (
    <aside className="portfolio-sidebar" aria-label="Profile and project filters">
      <header className="sidebar-profile">
        <div className="profile-photo">
          <img src={profilePhoto} alt="" width="64" height="64" />
        </div>
        {home ? <h1>Saw Yan Naing</h1> : <p><Link to={portfolioRoutes.home}>Saw Yan Naing</Link></p>}
      </header>
      <section className="sidebar-section" aria-labelledby="contact-title">
        <h2 id="contact-title">Contact</h2>
        <address className="sidebar-contact">
          <a href="mailto:synwill7777@gmail.com">synwill7777@gmail.com</a>
          <SocialLinks />
        </address>
      </section>
      <nav className="sidebar-resumes" aria-label="Résumé downloads">
        <a href={`${import.meta.env.BASE_URL}resumes/Saw.Naing.Resume.FS.pdf`} download>
          Full Stack Résumé
        </a>
        <a href={`${import.meta.env.BASE_URL}resumes/Saw.Naing.Resume.BE.pdf`} download>
          Backend Résumé
        </a>
      </nav>
      <details className="sidebar-controls" ref={controls} open>
        <summary>Pages and project filters</summary>
        <div className="sidebar-menu">
          <nav className="sidebar-nav" aria-label="Portfolio pages">
            <Link to={portfolioRoutes.documentation} aria-current={route === portfolioRoutes.documentation ? 'page' : undefined}>Documentation</Link>
          </nav>
          <SkillButtons filtersProjects={home || route === portfolioRoutes.projects} />
        </div>
      </details>
    </aside>
  )
}
