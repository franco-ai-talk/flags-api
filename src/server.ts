import { createApp } from "./app.js";
import { createDefaultStore } from "./store.js";

const port = Number(process.env.PORT ?? 4000);
const corsOrigin = process.env.CORS_ORIGIN;

const server = createApp(createDefaultStore(), { corsOrigin });

server.listen(port, "127.0.0.1", () => {
  const publicUrl = process.env.PORTLESS_URL ?? `http://127.0.0.1:${port}`;
  console.log(`flags-api ready on ${publicUrl} (port ${port})`);
});
