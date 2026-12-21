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
        <p><a className="portfolio-feature-link" href={`${portfolioRoutes.home}#experience-title`}>Experience &amp; Education timeline</a></p>
      </section>
    </main>
  )
}

export function PersonalProjectPage({ project }: { project: Project }) {
  return (
    <main className="portfolio-page">
      <header className="portfolio-page-intro">
        <p><a className="portfolio-feature-link" href={portfolioRoutes.projects}>All personal projects</a></p>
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
