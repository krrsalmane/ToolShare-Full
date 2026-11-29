# Frontend source layout

The frontend is a Vite + React application. Keep files grouped by feature so each feature can own its pages, API calls, and UI components.

```text
src/
  app/                 App-wide providers and application setup
  assets/              Images, fonts, and other static assets
  components/          Shared UI components (buttons, fields, loaders)
  features/
    auth/               Login, session state, and auth API calls
    stores/             Store pages and store-specific components
    tools/              Tool catalogue and tool management
    reservations/        Booking, availability, and reservation history
    users/               Account management
    movements/           Check-outs, returns, and overdue loans
  layouts/               Shared page shells (public and authenticated)
  pages/                 Top-level pages and role dashboards
  routes/                Route definitions and access guards
  services/              Shared API client and cross-feature services
  styles/                Global tokens and shared styles
  utils/                 Small reusable helpers
  App.jsx
  main.jsx
```

## Backend integration notes

- API prefix: `/api`; configure its origin with `VITE_API_URL` in a local `.env` file.
- Login: `POST /auth/login` with `{ email, motDePasse }`; response contains `{ token, user }`.
- Session check: `GET /auth/me` with `Authorization: Bearer <token>`.
- Roles are exactly `ADMIN`, `GESTIONNAIRE`, and `UTILISATEUR`.
- First-time setup may use `GET /installation/status` and `POST /installation` to create the first admin.
- Keep route visibility checks in the frontend for navigation, but rely on the backend for authorization.

The session context lives in `features/auth/SessionContext.jsx`, protected routes live in `routes/ProtectedRoute.jsx`, and API data is fetched with React Query from the role-specific pages.
