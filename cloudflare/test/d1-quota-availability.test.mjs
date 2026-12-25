import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("authentication and API workers surface D1 daily read quota exhaustion as retryable 503", async () => {
  const auth = await readFile(new URL("../auth.js", import.meta.url), "utf8");
  const api = await readFile(new URL("../web-api/worker.js", import.meta.url), "utf8");
  for (const source of [auth, api]) {
    assert.match(source, /function isD1QuotaExceeded\(error\)/);
    assert.match(source, /daily row read limit/i);
    assert.match(source, /code:"D1_QUOTA_EXCEEDED"/);
    assert.match(source, /"retry-after":"60"/);
    assert.match(source, /return d1QuotaUnavailable\(\)/);
  }
});

test("quota handling does not bypass authentication or session checks", async () => {
  const auth = await readFile(new URL("../auth.js", import.meta.url), "utf8");
  const api = await readFile(new URL("../web-api/worker.js", import.meta.url), "utf8");
  assert.match(auth, /if\(!validEmail\(email\)\|\|!password\)return fail/);
  assert.match(auth, /const mfa=await ownerMfaGate/);
  assert.match(api, /async function account\(request,env\)/);
  assert.match(api, /s\.revoked_at IS NULL AND s\.expires_at/);
  assert.match(api, /async function requireAdmin/);
});
