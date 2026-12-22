import { StaticRouter } from 'react-router'
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { Provider } from 'react-redux'
import App from './App'
import { getPortfolioMetadata, publishedRoutes } from './data/portfolioPages'
import type { PortfolioRoute } from './data/routes'
import { store } from './store/store'

export const routes = publishedRoutes

export function render(route: PortfolioRoute) {
  return {
    ...getPortfolioMetadata(route),
    markup: renderToString(
      <StrictMode>
        <Provider store={store}>
          <StaticRouter location={route}>
            <App />
          </StaticRouter>
        </Provider>
      </StrictMode>,
    ),
  }
}
