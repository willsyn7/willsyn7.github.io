import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from './store/store'
import { portfolioRoutes } from './data/routes'
import './index.css'
import App from './App'
import { getPortfolioMetadata, matchPortfolioRoute } from './data/portfolioPages'

const { pathname, hash, search } = window.location
const route = matchPortfolioRoute(pathname) ?? portfolioRoutes.home
const legacyRoute = hash.startsWith('#/') ? matchPortfolioRoute(hash.slice(1)) : undefined

if (route === portfolioRoutes.home && legacyRoute && legacyRoute !== route) {
  window.location.replace(legacyRoute + search)
} else {
  if (route === portfolioRoutes.home && hash === '#/') {
    window.history.replaceState(null, '', portfolioRoutes.home + search)
  }
  const root = document.getElementById('root')!
  document.title = getPortfolioMetadata(route).title
  const app = (
    <StrictMode>
      <Provider store={store}>
        <App route={route} />
      </Provider>
    </StrictMode>
  )

  if (root.hasChildNodes()) hydrateRoot(root, app)
  else createRoot(root).render(app)
}
