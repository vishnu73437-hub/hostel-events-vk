import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { readFrontendSource } from "../../scripts/frontend-source.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const frontend = readFrontendSource();

test("frontend session cache has versioning and cross-tab sync", () => {
  assert.ok(frontend.includes("const SESSION_CACHE_VERSION=2;"));
  assert.ok(frontend.includes("function broadcastSessionChange(reason)"));
  assert.ok(frontend.includes("function handleSessionSync(payload)"));
  assert.ok(frontend.includes("function setupSessionSync()"));
  assert.ok(frontend.includes("function startSessionKeepAlive()"));
  assert.ok(frontend.includes("function stopSessionKeepAlive()"));
  assert.ok(frontend.includes("visibilitychange"));
});

test("frontend session refresh retries and keeps a minimal cached account", () => {
  assert.ok(frontend.includes("for(let attempt=0;attempt<3;attempt++)"));
  assert.ok(frontend.includes("fullName:account.fullName||\"\""));
  assert.ok(frontend.includes("broadcastSessionChange(\"refresh\")"));
});

test("frontend logout clears the session cache and keep-alive timer", () => {
  assert.ok(frontend.includes("clearSessionCache();state.workspaceLoaded={};stopSessionKeepAlive();"));
});