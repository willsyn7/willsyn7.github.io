import { Link } from 'react-router'
import { education } from '../data/education'
import type { Project } from '../data/projects'
import { portfolioRoutes } from '../data/routes'

export function EducationPage() {
  return (
    <main className="portfolio-page">
      <header className="portfolio-page-intro">
        <h1>Education</h1>
      </header>
      <section className="portfolio-page-intro" aria-labelledby="university">
        <h2 id="university">{education.university}</h2>
        <p>{education.school} · {education.location}</p>
        <p>{education.degree}</p>
        <p>Graduated in <time dateTime={education.graduation}>{education.graduation}</time>.</p>
        <p><Link className="portfolio-feature-link" to={`${portfolioRoutes.home}#experience-title`}>Experience &amp; Education timeline</Link></p>
      </section>
    </main>
  )
}

export function PersonalProjectPage({ project }: { project: Project }) {
  return (
    <main className="portfolio-page">
      <header className="portfolio-page-intro">
        <p><Link className="portfolio-feature-link" to={portfolioRoutes.projects}>All personal projects</Link></p>
        <h1>{project.name}</h1>
        <p>{project.description}</p>
      </header>
      <section className="portfolio-page-intro" aria-labelledby="project-technologies-title">
        <h2 id="project-technologies-title">Technologies</h2>
        <ul className="tech-list">
          {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
        </ul>
        <p><a className="portfolio-feature-link" href={project.link}>View {project.name} on GitHub</a></p>
      </section>
    </main>
  )
}

export function HobbiesPage() {
  return (
    <main className="portfolio-page">
      <h1>Hobbies</h1>
      <ul className="interest-list">
        <li><Link className="portfolio-feature-link" to={portfolioRoutes.games}>Video games</Link></li>
        <li>Golf</li>
        <li>Badminton</li>
        <li>Gym</li>
        <li><Link className="portfolio-feature-link" to={portfolioRoutes.projects}>Building applications</Link></li>
      </ul>
    </main>
  )
}

const favoriteGames = {
  Strategy: ['Crusader Kings III', 'Total War: Warhammer III', 'Warhammer 40,000: Dawn of War', 'Stellaris'],
  Action: ['Deadlock', 'Bulletstorm'],
  ARPG: ['Elden Ring'],
  RPG: ['Baldur’s Gate 3', 'Assassin’s Creed IV: Black Flag', 'Borderlands', 'Red Dead Redemption'],
}

export function FavoriteGamesPage() {
  return (
    <main className="portfolio-page">
      <header className="portfolio-page-intro">
        <Link className="portfolio-feature-link" to={portfolioRoutes.hobbies}>All hobbies</Link>
        <h1>Favorite Games</h1>
      </header>
      <div className="game-genres">
        {Object.entries(favoriteGames).map(([genre, games]) => (
          <section key={genre}>
            <h2>{genre}</h2>
            <ul className="interest-list">
              {games.map((game) => <li key={game}>{game}</li>)}
            </ul>
          </section>
        ))}
      </div>
    </main>
  )
}
