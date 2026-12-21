import type { OSAnalyticsContribution } from './osAnalytics'
import { portfolioRoutes } from './routes'

export const authenticationMiddleware: OSAnalyticsContribution = {
  title: 'Authentication middleware',
  href: portfolioRoutes['authentication-middleware'],
  summary: 'Express orchestrates Google sign-in, and AWS Cognito federates with Google and issues the application tokens.',
  problem: 'The dashboard needed Google sign-in and a way to verify access to protected analytics endpoints.',
  solution: 'I built custom Express middleware for sign-in initiation, callback validation, and JWT verification. A short-lived, secure, HTTP-only browser cookie holds the OAuth state. Express exchanges the Cognito authorization code for tokens and verifies Cognito-issued access tokens on protected API requests using Cognito’s public signing keys (JWKS).',
  sequence: [
    ['Browser → Express', 'Initiate Google Sign-In.'],
    ['OAuth initiation middleware', 'Generate a cryptographically random state value.'],
    ['Express → Browser', 'Set a short-lived, Secure, HttpOnly cookie containing the state.'],
    ['Browser → Cognito', 'Follow the authorization redirect with the state parameter.'],
    ['Cognito → Google (via browser)', 'Redirect the user to Google for authentication.'],
    ['Google → Cognito (via browser)', 'Authenticate the user and return the Google authorization code to Cognito.'],
    ['Cognito ↔ Google', 'Complete the federated authentication exchange.'],
    ['Cognito → Browser', 'Redirect to the Express callback with a Cognito authorization code and the original state.'],
    ['Browser → Express callback', 'Send the code and state in the callback URL and automatically include the stored state cookie.'],
    ['OAuth callback middleware', 'Compare the returned state with the value in the cookie.'],
    ['Express → Browser', 'If state is invalid, reject the callback with an authentication error.'],
    ['Express → Cognito token endpoint', 'If state is valid, clear the state cookie and exchange the Cognito authorization code.'],
    ['Cognito → Express', 'Return the access token, ID token, and refresh token.'],
    ['Browser → Express protected API', 'On later protected requests, JWT verification middleware validates the Cognito-issued access token using Cognito’s public signing keys (JWKS).'],
  ],
  diagram: {
    nodes: {
      browser: {
        title: 'Client / Browser', subtitle: 'OAuth state cookie', kind: 'actor',
        description: 'Starts Google Sign-In, stores the short-lived OAuth state cookie, and sends it on the Express callback.',
      },
      initiation: {
        title: 'OAuth initiation', subtitle: 'Middleware', kind: 'compute',
        description: 'Generates cryptographically random state, sets the secure HTTP-only cookie, and redirects the browser to Cognito.',
      },
      callback: {
        title: 'OAuth callback', subtitle: 'Middleware', kind: 'compute',
        description: 'Compares the returned state with the cookie, rejects invalid state, and clears valid state before exchanging the Cognito authorization code.',
      },
      verification: {
        title: 'JWT verification', subtitle: 'Middleware', kind: 'compute',
        description: 'Verifies Cognito-issued access tokens on protected REST API requests using Cognito’s public signing keys (JWKS).',
      },
      cognito: {
        title: 'AWS Cognito', subtitle: 'Federation and tokens', kind: 'application',
        description: 'Federates with Google and issues access, ID, and refresh tokens after Express exchanges the Cognito authorization code.',
      },
      google: {
        title: 'Google', subtitle: 'Identity provider', kind: 'application',
        description: 'Authenticates the user and returns a Google authorization code to Cognito.',
      },
    },
    flows: [{
      title: 'Authentication architecture',
      description: 'Express handles sign-in and protected REST endpoints. Its three middleware components run inside the same backend service.',
      stages: [
        { nodes: ['browser'] },
        {
          nodes: ['initiation', 'callback', 'verification'],
          group: { id: 'express', title: 'Express.js backend', subtitle: 'Authentication and protected REST API' },
        },
        { nodes: ['cognito'] },
        { nodes: ['google'] },
      ],
      connections: [
        { from: 'browser', to: 'express', label: ['Sign-in and', 'API requests'] },
        { from: 'express', to: 'cognito', label: ['Redirect and', 'code exchange'] },
        { from: 'cognito', to: 'google', label: ['Federate', 'with Google'] },
      ],
    }],
  },
}
