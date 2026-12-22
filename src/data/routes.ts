export const portfolioRoutes = {
  home: '/',
  hobbies: '/hobbies/',
  games: '/favorite-games/',
  projects: '/projects/',
  education: '/education/',
  terminal: '/terminal/',
  documentation: '/documentation/',
  'os-analytics': '/os-analytics/',
  'go-ingestion': '/os-analytics/go-ingestion/',
  'bedrock-summarization': '/os-analytics/bedrock-summarization/',
  'redis-caching': '/os-analytics/redis-caching/',
  'redis-observability': '/os-analytics/redis-observability/',
  'authentication-middleware': '/os-analytics/authentication-middleware/',
} as const

export const diagramAnchors = { system: 'system-architecture', feature: 'feature-diagram' } as const

export type PortfolioRoute = (typeof portfolioRoutes)[keyof typeof portfolioRoutes] | `/projects/${string}/`
