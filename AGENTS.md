# flags-api Agent Instructions

## Repo Map

- `src/types.ts` - Domain types and API request/response DTOs.
- `src/store.ts` - In-memory seeded `FlagStore` with CRUD methods.
- `src/evaluate.ts` - Pure flag evaluation logic (`evaluateFlag`).
- `src/app.ts` - Node `http.createServer` handler, CORS, and JSON routing.
- `src/server.ts` - Process entry point reading `PORT` and `CORS_ORIGIN`.
- `test/flags.test.ts` - Unit and HTTP integration tests (`node:test`).

## Commands

- Setup worktree: `mise run setup`
- Start dev server (via `portless`): `mise run dev`
- Run full verification (typecheck + lint + test): `mise run check`

## Conventions

- Always use `pnpm`, never `npm` or `yarn`.
- Use named exports everywhere; avoid default exports.
- Prefer Node built-ins (`node:http`, `node:crypto`, `node:test`) over adding runtime dependencies unless explicitly required.
- Never hardcode `localhost:3000` or `localhost:4000`; respect `PORT` and `CORS_ORIGIN` from environment variables.
- Run `mise run check` after every meaningful edit and before finishing.
- When working inside a multi-root feature workspace, also read the shared `.ai/AGENTS.md`, `.ai/docs/adr/`, and `.ai/skills/` playbooks.
