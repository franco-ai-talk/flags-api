import http, { type IncomingMessage, type ServerResponse } from "node:http";
import { evaluateFlag } from "./evaluate.js";
import type { FlagStore } from "./store.js";
import type { CreateFlagInput, UpdateFlagInput } from "./types.js";

export interface AppOptions {
  corsOrigin?: string;
  worktreeSlug?: string;
}

function resolveCorsOrigin(requestOrigin: string | undefined, configuredOrigin?: string): string {
  if (!requestOrigin) {
    return configuredOrigin ?? "*";
  }
  if (configuredOrigin && requestOrigin === configuredOrigin) {
    return requestOrigin;
  }
  if (/^https?:\/\/([a-z0-9-]+\.)*localhost(:\d+)?$/i.test(requestOrigin)) {
    return requestOrigin;
  }
  return configuredOrigin ?? "https://web.localhost";
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

async function readJsonBody<T>(req: IncomingMessage): Promise<T> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf-8").trim();
  if (!raw) {
    return {} as T;
  }
  return JSON.parse(raw) as T;
}

export function createApp(store: FlagStore, options: AppOptions = {}): http.Server {
  return http.createServer(async (req, res) => {
    const corsOrigin = resolveCorsOrigin(req.headers.origin, options.corsOrigin);
    res.setHeader("Access-Control-Allow-Origin", corsOrigin);
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Vary", "Origin");

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url ?? "/", "http://localhost");
    const pathname = url.pathname;

    try {
      if (req.method === "GET" && pathname === "/health") {
        sendJson(res, 200, {
          status: "ok",
          service: "flags-api",
          worktree: options.worktreeSlug ?? "main",
        });
        return;
      }

      if (req.method === "GET" && pathname === "/api/flags") {
        const envFilter = url.searchParams.get("env");
        const staleOnly = url.searchParams.get("stale") === "true";
        const now = Date.now();

        let flags = store.list().map((flag) => {
          const ageMs = now - new Date(flag.updatedAt).getTime();
          return {
            ...flag,
            stale: ageMs > 30 * 24 * 60 * 60 * 1000,
          };
        });

        if (envFilter) {
          flags = flags.filter((flag) => flag.environment === envFilter);
        }
        if (staleOnly) {
          flags = flags.filter((flag) => flag.stale);
        }

        sendJson(res, 200, { flags });
        return;
      }

      if (req.method === "POST" && pathname === "/api/flags") {
        const body = await readJsonBody<CreateFlagInput>(req);
        if (!body.key || !body.name) {
          sendJson(res, 400, { error: "Both key and name are required." });
          return;
        }
        const created = store.create(body);
        sendJson(res, 201, { flag: created });
        return;
      }

      const evalMatch = pathname.match(/^\/api\/flags\/([^/]+)\/evaluate$/);
      if (req.method === "POST" && evalMatch?.[1]) {
        const flagKey = decodeURIComponent(evalMatch[1]);
        const flag = store.getByKey(flagKey);
        if (!flag) {
          sendJson(res, 404, { error: `Flag "${flagKey}" not found.` });
          return;
        }
        const body = await readJsonBody<{ userId?: string }>(req);
        const userId = body.userId?.trim();
        if (!userId) {
          sendJson(res, 400, { error: "userId is required." });
          return;
        }
        sendJson(res, 200, evaluateFlag(flag, userId));
        return;
      }

      const flagIdMatch = pathname.match(/^\/api\/flags\/([^/]+)$/);
      if (flagIdMatch?.[1]) {
        const flagId = decodeURIComponent(flagIdMatch[1]);

        if (req.method === "GET") {
          const flag = store.getById(flagId);
          if (!flag) {
            sendJson(res, 404, { error: "Flag not found." });
            return;
          }
          sendJson(res, 200, { flag });
          return;
        }

        if (req.method === "PATCH") {
          const body = await readJsonBody<UpdateFlagInput>(req);
          const updated = store.update(flagId, body);
          if (!updated) {
            sendJson(res, 404, { error: "Flag not found." });
            return;
          }
          sendJson(res, 200, { flag: updated });
          return;
        }

        if (req.method === "DELETE") {
          const deleted = store.delete(flagId);
          if (!deleted) {
            sendJson(res, 404, { error: "Flag not found." });
            return;
          }
          res.writeHead(204);
          res.end();
          return;
        }
      }

      sendJson(res, 404, { error: "Route not found." });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unexpected server error.";
      const status = error instanceof SyntaxError ? 400 : 400;
      sendJson(res, status, { error: message });
    }
  });
}
