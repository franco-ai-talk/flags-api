# flags-api

Lightweight Node.js and TypeScript service managing feature flag definitions and deterministic user evaluations for the Flagship console.

## Stack

- **Runtime:** Node.js 24 (managed via `mise`)
- **Language:** TypeScript (strict mode, ESM)
- **Tooling:** `pnpm`, Biome, `tsx`, `node:test`, `portless`

## Quick Start

```bash
mise run setup   # install dependencies, hydrate .env.local, link agent rules
mise run dev     # start behind portless (https://<branch>.flags-api.localhost)
mise run check   # typecheck + lint + unit/HTTP tests
```

## API Endpoints

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Health check and active worktree slug |
| `GET` | `/api/flags` | List all feature flags |
| `POST` | `/api/flags` | Create a new feature flag |
| `GET` | `/api/flags/:id` | Fetch a single flag by ID |
| `PATCH` | `/api/flags/:id` | Update a flag (name, description, enabled, environment) |
| `DELETE` | `/api/flags/:id` | Delete a flag |
| `POST` | `/api/flags/:key/evaluate` | Evaluate a flag for a `{ userId }` payload |

## Environment Variables

Hydrated automatically into `.env.local` by `mise run setup` (sourced from `../.env.local` if present, otherwise `.env.local.example`):

- `CORS_ORIGIN` - Allowed frontend origin for this worktree (e.g. `https://feat-flag-rollouts.web.localhost`)
- `WORKTREE_SLUG` - Normalized branch slug exposed by `/health`
- `PORT` / `PORTLESS_URL` - Injected automatically by `portless run`

## Project Layout

- `src/types.ts` - Shared domain types and request/response DTOs
- `src/store.ts` - In-memory seeded `FlagStore`
- `src/evaluate.ts` - Pure flag evaluation logic
- `src/app.ts` - HTTP router and CORS handling
- `src/server.ts` - Server entry point
- `test/flags.test.ts` - Unit and HTTP integration tests
