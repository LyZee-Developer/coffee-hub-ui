# coffee-hub-ui

The project we want to manage business coffee: Nuxt 4 + Nuxt UI single-page app for Coffee Hub. Source code lives in `app/`.

## Setup
```bash
npm install
npm run dev        # http://localhost:3000
```

Requests to `/api/**` are proxied to the Spring Boot API (`coffee-hub-api`, default `http://localhost:8080`), adding the version: `/api/auth/login` goes to `/api/v1/auth/login`.
Override with the `NUXT_BACKEND_URL` environment variable when building or starting the dev server.

## Checks
```bash
npm run lint
npm run typecheck
npm run build
```
