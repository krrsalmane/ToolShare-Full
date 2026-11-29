# ToolShare frontend

The frontend is a React application built with Vite. It uses React Router for pages, Context API for the signed-in session, Axios for API requests, and React Query for API data and cache updates.

## Start locally

From this folder, install dependencies and start Vite:

```bash
npm ci
npm run dev
```

By default the frontend talks to `http://localhost:3001/api`. Set `VITE_API_URL` in a local `.env` file if the backend uses another address.

## Main folders

- `src/pages/` contains complete pages.
- `src/features/auth/` contains login and shared session state.
- `src/layouts/` contains the authenticated app layout and role navigation.
- `src/routes/` contains the role-protected route component.
- `src/services/api.js` configures Axios and adds the session token to requests.
- `src/app/AppProviders.jsx` sets up React Query and the session context.

The app has separate navigation for `UTILISATEUR` (client), `GESTIONNAIRE` (manager), and `ADMIN` (administrator). The API remains responsible for enforcing permissions.

## Scripts

```bash
npm run lint
npm test
npm run build
```

## Docker

`Dockerfile` has a `development` target used by Docker Compose for hot reload, and a production target that serves the built app with Nginx. Set the production `VITE_API_URL` build argument to the public API URL.
