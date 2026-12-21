import { osAnalyticsContributions } from './osAnalytics'
import { getFeatureDiagram } from './portfolioPages'
import { diagramAnchors, portfolioRoutes } from './routes'
import { canonicalProjectSkill, filterProjects, personalProjects } from './projectFilters'
import { getProjectPageHref } from './projects'

export const terminalCommands = [
  { syntax: 'help', description: 'Show available commands.' },
  { syntax: 'features', description: 'List OS Analytics features, command names, and diagram links.' },
  { syntax: 'view os analytics', description: 'Open the OS Analytics overview.' },
  { syntax: 'view <feature>', description: 'Open a feature walkthrough by name or command name.' },
  { syntax: 'view <feature> diagram', description: 'Jump directly to a feature diagram, if available.' },
  { syntax: 'skill <name>', description: 'Find personal projects tagged with a skill. Google Cloud is an alias for GCP.' },
  { syntax: 'clear', description: 'Clear the terminal output.' },
]

const overview = portfolioRoutes['os-analytics']
export const terminalFeatures = osAnalyticsContributions.map((contribution) => ({
  title: contribution.title,
  commandName: contribution.href.slice(overview.length, -1),
  href: contribution.href,
  diagramHref: getFeatureDiagram(contribution) ? `${contribution.href}#${diagramAnchors.feature}` : undefined,
}))

export type TerminalResult =
  | { kind: 'help' | 'features' }
  | { kind: 'clear' }
  | { kind: 'navigate'; href: string }
  | { kind: 'message'; text: string }
  | { kind: 'skill'; skill: string; href: string; projects: { title: string; href: string }[] }

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

export function runTerminalCommand(input: string): TerminalResult {
  const [command, ...words] = input.trim().toLowerCase().split(/\s+/)
  if (words.length === 0 && command === 'clear') return { kind: 'clear' }
  if (words.length === 0 && (command === 'help' || command === 'features')) {
    return { kind: command }
  }
  if (command === 'skill') {
    const query = words.join(' ')
    if (!query) return { kind: 'message', text: 'Try skill GCP or skill Google Cloud.' }
    const skill = canonicalProjectSkill(query)
    const matches = skill ? filterProjects(personalProjects, [skill]) : []
    if (!skill || !matches.length) return { kind: 'message', text: `No personal projects match “${query}”.` }
    const href = `${portfolioRoutes.projects}?${new URLSearchParams({ skill })}`
    return { kind: 'skill', skill, href, projects: matches.map((project) => ({ title: project.name, href: getProjectPageHref(project) })) }
  }
  if (command !== 'view') {
    return { kind: 'message', text: 'Unknown command. Type help to see available commands.' }
  }

  const target = normalize(words.join(' '))
  const diagram = target === 'diagram' || target.startsWith('diagram ') || target.endsWith(' diagram')
  const name = target.replace(/^diagram(?: |$)/, '').replace(/ diagram$/, '').replace(/^feature /, '')
  if (!name) {
    return { kind: 'message', text: 'Try view os analytics, view <feature>, or view <feature> diagram.' }
  }
  if (name === 'os analytics' || name === 'osanalytics' || name === 'os labs os analytics') {
    return { kind: 'navigate', href: diagram ? `${overview}#${diagramAnchors.system}` : overview }
  }

  const feature = terminalFeatures.find((item) => (
    name === normalize(item.commandName) || name === normalize(item.title)
  ))
  if (!feature) {
    return { kind: 'message', text: 'No OS Analytics feature matches that name. Type features to list available features.' }
  }
  if (diagram && !feature.diagramHref) {
    return { kind: 'message', text: `${feature.title} has no published diagram.` }
  }
  return { kind: 'navigate', href: (diagram && feature.diagramHref) || feature.href }
}
