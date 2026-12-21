export const portfolioRoutes = {
  home: '/',
  'os-analytics': '/os-analytics/',
  'go-ingestion': '/os-analytics/go-ingestion/',
  'bedrock-summarization': '/os-analytics/bedrock-summarization/',
  'redis-caching': '/os-analytics/redis-caching/',
  'redis-observability': '/os-analytics/redis-observability/',
  'authentication-middleware': '/os-analytics/authentication-middleware/',
} as const

export type PortfolioRoute = (typeof portfolioRoutes)[keyof typeof portfolioRoutes]

export function matchPortfolioRoute(path: string) {
  const directory = path.replace(/\/index\.html$/, '/')
  const normalized = directory.endsWith('/') ? directory : `${directory}/`
  return Object.values(portfolioRoutes).find((route) => route === normalized)
}
