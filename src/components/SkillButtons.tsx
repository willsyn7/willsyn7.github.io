import { Link, useLocation } from 'react-router'
import { skills } from '../data/skills'
import { portfolioRoutes } from '../data/routes'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { toggleSkill } from '../store/projectsSlice'

export default function SkillButtons({ filtersProjects }: { filtersProjects: boolean }) {
  const { search } = useLocation()
  const dispatch = useAppDispatch()
  const selectedSkills = useAppSelector((state) => state.projects.selectedSkills)

  return (
    <section className="sidebar-section" aria-labelledby="core-skills-title">
      <h2 id="core-skills-title">Core Skills</h2>
      <div className="skills-row">
        {skills.map((skill) => {
          if (!filtersProjects) return <span key={skill} className="skill-label">{skill}</span>
          const isSelected = selectedSkills.includes(skill)
          return (
            <button
              key={skill}
              type="button"
              className={'skill-button' + (isSelected ? ' skill-button--active' : '')}
              aria-pressed={isSelected}
              aria-controls="project-results"
              onClick={() => dispatch(toggleSkill(skill))}
            >
              {skill}
            </button>
          )
        })}
      </div>
      <Link className="sidebar-projects-link portfolio-feature-link" to={filtersProjects ? `${search}#projects` : portfolioRoutes.projects}>View projects</Link>
    </section>
  )
}
