import { Link } from 'react-router'
import { getProjectPageHref } from '../data/projects'
import type { Project } from '../data/projects'
import { GitHubIcon } from './icons'

interface ProjectBoxProps {
  project: Project
  expanded: boolean
  onToggle: () => void
}

export default function ProjectBox({ project, expanded, onToggle }: ProjectBoxProps) {
  return (
    <article id={project.id} className={'project-box' + (expanded ? ' project-box--active' : '')}>
      <a
        className="project-github-link"
        href={project.link}
        target="_blank"
        rel="noreferrer"
        aria-label={`View ${project.name} on GitHub`}
      >
        <GitHubIcon />
      </a>
      <div className="project-copy">
        <h3><Link className="portfolio-feature-link" to={getProjectPageHref(project)}>{project.name}</Link></h3>
        <p>{project.description}</p>
        <button className="project-preview-toggle" type="button" aria-expanded={expanded}
          aria-label={`${expanded ? 'Hide' : 'Show'} preview for ${project.name}`} onClick={onToggle}>
          {expanded ? 'Hide preview' : 'Show preview'}
        </button>
      </div>
      <ul className="tech-list">
        {project.technologies.map((tech) => (
          <li key={tech}>{tech}</li>
        ))}
      </ul>
    </article>
  )
}
