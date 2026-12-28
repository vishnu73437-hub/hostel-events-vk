import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { validateWranglerConfig } from "../scripts/deploy-guard.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

function tempConfig(contents, files = {}) {
  const dir = mkdtempSync(join(tmpdir(), "eventhub-deploy-guard-"));
  for (const [name, body] of Object.entries(files)) {
    writeFileSync(join(dir, name), body);
  }
  const configFile = join(dir, "wrangler.toml");
  writeFileSync(configFile, contents);
  return { dir, configFile };
}

test("repository Worker configs use safe production entry points", () => {
  for (const config of ["wrangler.toml", "web-api/wrangler.toml", "monitor/wrangler.toml", "wrangler-web-api.toml"]) {
    const result = validateWranglerConfig(join(root, config));
    assert.equal(result.ok, true, config + ": " + result.errors.join(" "));
  }
  const auth = validateWranglerConfig(join(root, "wrangler.toml"));
  assert.equal(auth.name, "eventhub-vk");
  assert.equal(auth.main, "auth.js");
});

test("guard blocks worker.js as the eventhub-vk entry point", () => {
  const { dir, configFile } = tempConfig('name = "eventhub-vk"\nmain = "worker.js"\n', {
    "worker.js": "export default { fetch() { return new Response('legacy'); } };\n",
    "auth.js": "export default { fetch() { return new Response('auth'); } };\n"
  });
  try {
    const result = validateWranglerConfig(configFile);
    assert.equal(result.ok, false);
    assert.ok(result.errors.some(message => message.includes("eventhub-vk") && message.includes("auth.js")));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("guard blocks deploying the legacy cloudflare/worker.js entry point", () => {
  const legacyPath = join(root, "worker.js").replaceAll("\\", "/");
  const { dir, configFile } = tempConfig('name = "eventhub-vk"\nmain = "' + legacyPath + '"\n');
  try {
    const result = validateWranglerConfig(configFile);
    assert.equal(result.ok, false);
    assert.ok(result.errors.some(message => message.includes("legacy cloudflare/worker.js")));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("guarded deploy script exits before Wrangler when the target is unsafe", () => {
  const { dir, configFile } = tempConfig('name = "eventhub-vk"\nmain = "worker.js"\n', {
    "worker.js": "export default {};\n"
  });
  try {
    const result = spawnSync(process.execPath, [join(root, "scripts", "deploy-worker.mjs"), configFile], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, WRANGLER_BIN: "/nonexistent/wrangler-should-not-run" }
    });
    assert.equal(result.status, 1);
    assert.match(result.stdout + result.stderr, /Deployment blocked/);
    assert.match(result.stdout + result.stderr, /eventhub-vk/);
    assert.ok(!(result.stdout + result.stderr).includes("Could not start Wrangler"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("deploy safety check script passes on the repository configs", () => {
  const result = spawnSync(process.execPath, [join(root, "scripts", "check-deploy-safety.mjs")], {
    cwd: root,
    encoding: "utf8"
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /OK: wrangler\.toml deploys eventhub-vk with entry point auth\.js/);
});
