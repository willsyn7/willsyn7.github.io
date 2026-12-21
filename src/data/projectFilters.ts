import { projects } from './projects'
import type { Project } from './projects'
import { skills } from './skills'

const aliases: Record<string, string[]> = {
  ai: ['aws bedrock', 'vertex ai', 'openai', 'azure ai foundry'],
  'js/ts': ['javascript', 'typescript'],
  nosql: ['mongodb', 'azure cosmos db'],
  'react.js': ['react'],
  gcp: ['google cloud'],
}

export const personalProjects = projects.filter((project) => !project.portfolioHref)

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, ' ')
}

export function canonicalProjectSkill(skill: string) {
  const name = normalize(skill)
  if (name === 'google cloud') return 'GCP'
  return skills.find((candidate) => normalize(candidate) === name) ??
    projects.flatMap(({ technologies }) => technologies).find((technology) => normalize(technology) === name)
}

export function filterProjects(projectList: Project[], selectedSkills: string[]) {
  if (selectedSkills.length === 0) return projectList
  const technologies = new Set(selectedSkills.flatMap((skill) => {
    const name = normalize(skill)
    return [name, ...(aliases[name] ?? [])]
  }))
  return projectList.filter((project) => project.technologies.some((technology) => technologies.has(normalize(technology))))
}
