import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { checkedConfigs, resolveDeployConfig, validateWranglerConfig } from "../scripts/deploy-guard.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

function tempConfig(contents, files = {}) {
  const dir = mkdtempSync(join(tmpdir(), "eventhub-deploy-guard-"));
  for (const [name, body] of Object.entries(files)) writeFileSync(join(dir, name), body);
  const configFile = join(dir, "wrangler.toml");
  writeFileSync(configFile, contents);
  return { dir, configFile };
}

test("repository Worker configs use safe production entry points", () => {
  for (const config of Object.keys(checkedConfigs)) {
    const result = validateWranglerConfig(join(root, config));
    assert.equal(result.ok, true, config + ": " + result.errors.join(" "));
  }
  const auth = validateWranglerConfig(join(root, "wrangler.toml"));
  assert.equal(auth.name, "eventhub-vk");
  assert.equal(auth.main, "auth.js");
});

test("guard blocks worker.js as the eventhub-vk entry point", () => {
  const { dir, configFile } = tempConfig('name = "eventhub-vk"\nmain = "worker.js"\n', {
    "worker.js": "export default {};\n",
    "auth.js": "export default {};\n"
  });
  try {
    const result = validateWranglerConfig(configFile);
    assert.equal(result.ok, false);
    assert.ok(result.errors.some(message => message.includes("eventhub-vk") && message.includes("auth.js")));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("legacy VK Mini App source is outside the deployable cloudflare directory", () => {
  assert.equal(existsSync(join(root, "worker.js")), false, "cloudflare/worker.js must not exist");
  assert.equal(existsSync(join(root, "qrcode.mjs")), false, "cloudflare/qrcode.mjs must not exist");
  assert.equal(existsSync(join(root, "..", "legacy", "vk-mini-app", "worker.js")), true);
  assert.equal(existsSync(join(root, "..", "legacy", "vk-mini-app", "qrcode.mjs")), true);
  const auth = validateWranglerConfig(join(root, "wrangler.toml"));
  assert.equal(auth.ok, true);
  assert.equal(auth.main, "auth.js");
});

test("guard blocks deploying legacy VK Mini App source", () => {
  const legacyPath = join(root, "..", "legacy", "vk-mini-app", "worker.js").replaceAll("\\", "/");
  const { dir, configFile } = tempConfig('name = "eventhub-test"\nmain = "' + legacyPath + '"\n');
  try {
    const result = validateWranglerConfig(configFile);
    assert.equal(result.ok, false);
    assert.ok(result.errors.some(message => message.includes("legacy VK Mini App")));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("guard reads only top-level name and main", () => {
  const { dir, configFile } = tempConfig('name = "eventhub-vk"\nmain = "worker.js"\n[vars]\nmain = "auth.js"\n', {
    "worker.js": "export default {};\n",
    "auth.js": "export default {};\n"
  });
  try {
    const result = validateWranglerConfig(configFile);
    assert.equal(result.ok, false);
    assert.equal(result.main, "worker.js");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("guard blocks unknown config paths and the alternate Web API config", () => {
  for (const config of ["wrangler-web-api.toml", "../outside.toml", "/tmp/other.toml", "worker.js", "../legacy/vk-mini-app/worker.js"]) {
    const result = resolveDeployConfig(config);
    assert.equal(result.ok, false, config + " must be rejected");
    assert.ok(result.errors.some(message => message.includes("unknown config")));
  }
  assert.equal(resolveDeployConfig("wrangler.toml").ok, true);
});

test("guarded deploy script refuses bad config or extra flags before starting Wrangler", () => {
  const cases = [
    ["wrangler-web-api.toml"],
    ["wrangler.toml", "--name", "eventhub-vk"],
    ["wrangler.toml", "--config", "other.toml"],
    ["wrangler.toml", "worker.js"]
  ];
  for (const args of cases) {
    const result = spawnSync(process.execPath, [join(root, "scripts", "deploy-worker.mjs"), ...args], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, WRANGLER_BIN: "/nonexistent/wrangler-should-not-run" }
    });
    const output = result.stdout + result.stderr;
    assert.equal(result.status, 1, args.join(" "));
    assert.match(output, /Deployment blocked/);
    assert.ok(!output.includes("Could not start Wrangler"), args.join(" "));
  }
});

test("deploy safety check script passes on the repository configs", () => {
  const result = spawnSync(process.execPath, [join(root, "scripts", "check-deploy-safety.mjs")], {
    cwd: root,
    encoding: "utf8"
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /OK: wrangler\.toml deploys eventhub-vk with auth\.js/);
});
