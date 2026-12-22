import { osAnalyticsContributions } from './osAnalytics'
import type { OSAnalyticsContribution } from './osAnalytics'
import { education } from './education'
import { personalProjects } from './projectFilters'
import { getProjectPageHref, osAnalyticsName } from './projects'
import { portfolioRoutes } from './routes'
import type { PortfolioRoute } from './routes'

export const publishedRoutes = [...Object.values(portfolioRoutes), ...personalProjects.map(getProjectPageHref)]

export function matchPortfolioRoute(path: string) {
  const directory = path.replace(/\/index\.html$/, '/')
  const normalized = directory.endsWith('/') ? directory : `${directory}/`
  return publishedRoutes.find((route) => route === normalized)
}

export function findPersonalProject(route: PortfolioRoute) {
  return personalProjects.find((project) => getProjectPageHref(project) === route)
}

export function findContribution(route: PortfolioRoute) {
  return osAnalyticsContributions.find(({ href }) => href === route)
}

export function getFeatureDiagram(contribution: OSAnalyticsContribution) {
  if (contribution.href === portfolioRoutes['go-ingestion']) return 'telemetry'
  if (contribution.href === portfolioRoutes['bedrock-summarization']) return 'bedrock'
  return contribution.diagram
}

const pageMetadata: Partial<Record<PortfolioRoute, { title: string; description: string }>> = {
  [portfolioRoutes.home]: {
    title: 'Saw Yan Naing | Portfolio',
    description: 'Software engineering portfolio for Saw Yan Naing, with a professional summary, OS Analytics work, personal projects, and education.',
  },
  [portfolioRoutes.hobbies]: {
    title: 'Hobbies',
    description: 'What Saw Yan Naing enjoys outside of work, from video games and sports to building applications.',
  },
  [portfolioRoutes.games]: {
    title: 'Favorite Games',
    description: 'Saw Yan Naing’s favorite strategy, action, action RPG, and role-playing games.',
  },
  [portfolioRoutes.projects]: {
    title: 'Projects',
    description: 'Personal software projects by Saw Yan Naing, with descriptions, technologies, and source code links.',
  },
  [portfolioRoutes.education]: {
    title: 'Education',
    description: `${education.university}, ${education.school}. ${education.degree}. Graduated in ${education.graduation}.`,
  },
  [portfolioRoutes['os-analytics']]: {
    title: osAnalyticsName,
    description: 'Open-source web analytics for React teams. Read the system architecture and walkthroughs for Go ingestion, Bedrock, Redis, and authentication.',
  },
  [portfolioRoutes.terminal]: {
    title: 'OS Analytics Terminal',
    description: 'Browser-based portfolio terminal for opening OS Analytics walkthroughs and finding personal projects by skill.',
  },
  [portfolioRoutes.documentation]: {
    title: 'OS Analytics Documentation',
    description: 'Portfolio terminal commands and direct links to OS Analytics features and diagrams.',
  },
}

export function getPortfolioMetadata(route: PortfolioRoute) {
  const project = findPersonalProject(route)
  const contribution = findContribution(route)
  const metadata = pageMetadata[route]
  const title = metadata?.title ?? project?.name ?? contribution?.title
  return {
    title: route !== portfolioRoutes.home && title ? `${title} | Saw Yan Naing` : 'Saw Yan Naing | Portfolio',
    description: metadata?.description ?? project?.description ?? contribution?.summary ?? '',
  }
}
