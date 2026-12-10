# Coding Standards (`flags-api`)

## Style

- Use strict TypeScript with no `any` or unsafe type assertions.
- Prefer named exports everywhere; avoid default exports.
- Format and lint with Biome (`pnpm run lint` / `pnpm run format`, 2-space indent, 100-char line width).
- Use `.js` extensions on relative ESM imports (NodeNext module resolution).

## Testing

- Write tests with Node's built-in `node:test` and `node:assert/strict` (run via `pnpm run test`).
- Bind test HTTP servers to port `0` (`server.listen(0, "127.0.0.1")`) and always close them in `finally`.
- Cover both happy paths and invalid input / HTTP 400 / HTTP 404 edge cases.

## Architecture

- Keep HTTP routing (`src/app.ts`), state (`src/store.ts`), and pure domain logic (`src/evaluate.ts`) separated.
- Prefer Node built-ins (`node:http`, `node:crypto`, `node:test`) unless an issue explicitly requests a package (e.g. `zod`).
- Never hardcode `localhost:3000` or `localhost:4000`; read `PORT`, `CORS_ORIGIN`, and `PORTLESS_URL` from the environment.
