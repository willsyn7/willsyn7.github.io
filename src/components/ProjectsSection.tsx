import { Link, useSearchParams } from 'react-router'
import { useEffect } from 'react'
import { projects } from '../data/projects'
import { canonicalProjectSkill, filterProjects, personalProjects } from '../data/projectFilters'
import { portfolioRoutes } from '../data/routes'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { setProjectSkills, toggleExpanded } from '../store/projectsSlice'
import ProjectBox from './ProjectBox'
import ProjectDetail from './ProjectDetail'

export default function ProjectsSection({ personalOnly = false }: { personalOnly?: boolean }) {
  const [params, setParams] = useSearchParams()
  const dispatch = useAppDispatch()
  const expandedProjectId = useAppSelector((state) => state.projects.expandedProjectId)
  const selectedSkills = useAppSelector((state) => state.projects.selectedSkills)
  const projectList = personalOnly ? personalProjects : projects
  const filteredProjects = filterProjects(projectList, selectedSkills)
  const expandedProject = filteredProjects.find((project) => project.id === expandedProjectId)

  useEffect(() => {
    const query = params.get('skill')
    const skill = query ? canonicalProjectSkill(query) : undefined
    dispatch(setProjectSkills(skill ? [skill] : []))
  }, [dispatch, params])

  const Heading = personalOnly ? 'h1' : 'h2'
  return (
    <section className="projects-section" aria-labelledby="projects">
      <Heading id="projects" tabIndex={-1}>Projects</Heading>
      {!personalOnly && <p className="projects-index-link"><Link className="portfolio-feature-link" to={portfolioRoutes.projects}>Browse personal projects</Link></p>}
      <p className="project-filter-status" role="status">
        {selectedSkills.length > 0 && `Showing ${filteredProjects.length} of ${projectList.length} projects for ${selectedSkills.join(', ')}.`}
      </p>
      {selectedSkills.length > 0 && (
        <button className="skill-button clear-project-filters" type="button" onClick={() => {
          dispatch(setProjectSkills([]))
          if (params.has('skill')) {
            const next = new URLSearchParams(params)
            next.delete('skill')
            setParams(next, { replace: true })
          }
        }}>Clear filters</button>
      )}

      <div className={`project-rows${personalOnly ? ' project-previews' : ''}`} id="project-results">
        {filteredProjects.map((project) => (
          <ProjectBox key={project.id} project={project}
            expanded={project.id === expandedProjectId} onToggle={() => dispatch(toggleExpanded(project.id))} />
        ))}
      </div>
      {expandedProject && <ProjectDetail project={expandedProject} />}
    </section>
  )
}
