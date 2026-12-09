import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import test from "node:test";
import { createApp } from "../src/app.js";
import { evaluateFlag } from "../src/evaluate.js";
import { createDefaultStore } from "../src/store.js";
import type { FeatureFlag } from "../src/types.js";

test("evaluateFlag reflects enabled boolean state", () => {
  const flag: FeatureFlag = {
    id: "f1",
    key: "test-flag",
    name: "Test Flag",
    description: "",
    enabled: true,
    environment: "staging",
    updatedAt: new Date().toISOString(),
  };

  assert.equal(evaluateFlag(flag, "user-1").enabled, true);
  assert.equal(evaluateFlag({ ...flag, enabled: false }, "user-1").enabled, false);
});

test("HTTP CRUD lifecycle works cleanly", async () => {
  const server = createApp(createDefaultStore(), { worktreeSlug: "test" });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));

  try {
    const { port } = server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${port}`;

    const listRes = await fetch(`${baseUrl}/api/flags`);
    assert.equal(listRes.status, 200);
    const listBody = (await listRes.json()) as { flags: FeatureFlag[] };
    assert.ok(listBody.flags.length >= 6);

    const createRes = await fetch(`${baseUrl}/api/flags`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: "beta-search",
        name: "Beta Search",
        environment: "staging",
        enabled: true,
      }),
    });
    assert.equal(createRes.status, 201);
    const { flag } = (await createRes.json()) as { flag: FeatureFlag };
    assert.equal(flag.key, "beta-search");

    const evalRes = await fetch(`${baseUrl}/api/flags/beta-search/evaluate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: "alice" }),
    });
    assert.equal(evalRes.status, 200);
    const evalBody = (await evalRes.json()) as { enabled: boolean };
    assert.equal(evalBody.enabled, true);

    const patchRes = await fetch(`${baseUrl}/api/flags/${flag.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: false }),
    });
    assert.equal(patchRes.status, 200);
    const patched = (await patchRes.json()) as { flag: FeatureFlag };
    assert.equal(patched.flag.enabled, false);

    const delRes = await fetch(`${baseUrl}/api/flags/${flag.id}`, { method: "DELETE" });
    assert.equal(delRes.status, 204);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
  }
});
