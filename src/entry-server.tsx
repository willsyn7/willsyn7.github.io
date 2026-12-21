import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { Provider } from 'react-redux'
import App from './App'
import { getPortfolioTitle } from './data/portfolioPages'
import { portfolioRoutes } from './data/routes'
import type { PortfolioRoute } from './data/routes'
import { store } from './store/store'

export const routes = Object.values(portfolioRoutes)

export function render(route: PortfolioRoute) {
  return {
    title: getPortfolioTitle(route),
    markup: renderToString(
      <StrictMode>
        <Provider store={store}>
          <App route={route} />
        </Provider>
      </StrictMode>,
    ),
  }
}
