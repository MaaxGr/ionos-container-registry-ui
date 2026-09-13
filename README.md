# IONOS Container Registry UI

A web dashboard for browsing and managing [IONOS Container Registry](https://www.ionos.com/cloud/container-registry) resources. View registries, repositories, and artifacts, and manage access tokens with scoped permissions — all through a modern single-page interface.

Built with [Nuxt](https://nuxt.com) and [Nuxt UI](https://ui.nuxt.com), with server-side API routes that proxy requests to the [IONOS Container Registry SDK](https://www.npmjs.com/package/@ionos-cloud/sdk-nodejs-container-registry).

## Features

- **Registry overview** — list all container registries with location and hostname
- **Repositories** — browse repositories per registry with artifact, pull, and push counts
- **Artifacts** — inspect image tags, digests, media types, and usage statistics
- **Access tokens** — create, view, update, and delete registry tokens
- **Scope builder** — define token permissions at registry or repository level (`pull`, `push`, `delete`) with glob patterns
- **Repository authorization** — see which tokens are authorized for a given repository
- **Command palette** — quick navigation across registries via keyboard shortcut (`⌘K` / `Ctrl+K`)
- **Light & dark mode** — IONOS-branded theme with system preference support
- **App login** — username/password gate to protect the dashboard

## Prerequisites

- [Node.js](https://nodejs.org/) 20 or later
- [pnpm](https://pnpm.io/) 9 or later
- An IONOS Cloud account with Container Registry access
- API credentials (token or username/password) with permissions to manage your registries

## Getting started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure credentials

Copy the example environment file and add your credentials:

```bash
cp .env.example .env
```

All credentials are read server-side only and never exposed to the browser.

**App login (required)**

```env
AUTH_USERNAME=your-username
AUTH_PASSWORD=your-password
NUXT_SESSION_PASSWORD=a-random-string-with-at-least-32-characters
```

The server will not start without these variables. `NUXT_SESSION_PASSWORD` is used to seal session cookies and must be at least 32 characters. Use a strong random value in production.

Nuxt runtime config equivalents (`NUXT_AUTH_USERNAME`, `NUXT_AUTH_PASSWORD`) are also supported.

**IONOS API credentials**

**Option A — API token (recommended)**

```env
IONOS_TOKEN=your-ionos-api-token
```

**Option B — Username and password**

```env
IONOS_USERNAME=your-ionos-username
IONOS_PASSWORD=your-ionos-password
```

**Optional**

| Variable | Description |
| --- | --- |
| `IONOS_API_URL` | Override the default IONOS API base URL |
| `NUXT_PUBLIC_SITE_URL` | Public site URL (used for Open Graph metadata) |

Nuxt runtime config equivalents (`NUXT_IONOS_TOKEN`, `NUXT_IONOS_USERNAME`, etc.) are also supported. See [`.env.example`](.env.example) for the full list.

### 3. Start the development server

```bash
pnpm dev
```

The app runs at [http://localhost:5184](http://localhost:5184).

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Build for production |
| `pnpm preview` | Preview the production build locally |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Run TypeScript type checking |

## Production

Build and preview the application:

```bash
pnpm build
pnpm preview
```

Deploy the output of `pnpm build` to any Node.js-compatible host that supports Nuxt server routes. See the [Nuxt deployment docs](https://nuxt.com/docs/getting-started/deployment) for platform-specific guides.

> **Note:** This app runs as a client-side SPA (`ssr: false`) but requires the Nuxt server for API routes that communicate with the IONOS API. A static export without server support will not work.

## Architecture

```
Browser (Vue SPA)
    │
    ▼
Nuxt server API routes  (/api/registries/…)
    │
    ▼
IONOS Container Registry SDK
    │
    ▼
IONOS Cloud API
```

All IONOS credentials are handled exclusively on the server. The frontend communicates only with the local `/api/*` endpoints.

## Project structure

```
app/
  components/       # UI components (token forms, modals, scope builder)
  composables/      # Shared composables (navigation, etc.)
  layouts/          # Dashboard layout with sidebar
  pages/            # Route pages (registries, repositories, tokens, artifacts)
  types/            # TypeScript type definitions
  utils/            # Client-side helpers
server/
  api/              # Nuxt server routes (REST proxy)
  services/         # IONOS SDK integration layer
```

## Tech stack

- [Nuxt 4](https://nuxt.com) — Vue framework with server API routes
- [Nuxt UI 4](https://ui.nuxt.com) — dashboard components and theming
- [Tailwind CSS 4](https://tailwindcss.com) — utility-first styling
- [@ionos-cloud/sdk-nodejs-container-registry](https://www.npmjs.com/package/@ionos-cloud/sdk-nodejs-container-registry) — official IONOS SDK
- [VueUse](https://vueuse.org) — Vue composition utilities
- TypeScript

## Security

- Store credentials in environment variables, never commit them to version control
- The `.env` file is excluded from git by default
- App login credentials (`AUTH_USERNAME` / `AUTH_PASSWORD`) protect access to the dashboard; IONOS API credentials are separate and also stay server-side
- Use a strong random `NUXT_SESSION_PASSWORD` in production (at least 32 characters)
- Session cookies are HTTP-only and sealed by `nuxt-auth-utils`
- Token passwords are shown only once at creation time and are not retrievable afterwards
- Consider restricting network access to the deployment when running in production

## License

[MIT](LICENSE)
