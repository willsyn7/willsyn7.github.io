import { osAnalyticsContributions } from './osAnalytics'
import { osAnalyticsName } from './projects'
import { portfolioRoutes } from './routes'
import type { PortfolioRoute } from './routes'

export function findContribution(route: PortfolioRoute) {
  return osAnalyticsContributions.find(({ href }) => href === route)
}

export function getPortfolioTitle(route: PortfolioRoute) {
  const title = route === portfolioRoutes['os-analytics'] ? osAnalyticsName : findContribution(route)?.title
  return title ? `${title} | Saw Yan Naing` : 'Saw Yan Naing | Portfolio'
}
