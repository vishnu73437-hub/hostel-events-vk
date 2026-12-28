import test from "node:test";
import assert from "node:assert/strict";
import { chmodSync, existsSync, mkdtempSync, symlinkSync, writeFileSync, rmSync } from "node:fs";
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
      env: { ...process.env, NODE_ENV: "test", WRANGLER_BIN: "/nonexistent/wrangler-should-not-run" }
    });
    const output = result.stdout + result.stderr;
    assert.equal(result.status, 1, args.join(" "));
    assert.match(output, /Deployment blocked/);
    assert.ok(!output.includes("Could not start Wrangler"), args.join(" "));
  }
});

test("guard blocks a config where a later line changes name or main", () => {
  const multiline = tempConfig('name = "eventhub-vk"\nmain = "auth.js"\nnote = """\nmain = "worker.js"\n"""\n', {
    "worker.js": "export default {};\n",
    "auth.js": "export default {};\n"
  });
  const repeated = tempConfig('name = "eventhub-vk"\nname = "eventhub-other"\nmain = "auth.js"\n', {
    "auth.js": "export default {};\n"
  });
  try {
    const first = validateWranglerConfig(multiline.configFile);
    assert.equal(first.ok, false);
    assert.ok(first.errors.some(message => message.includes("more than one top-level \"main\"")));
    const second = validateWranglerConfig(repeated.configFile);
    assert.equal(second.ok, false);
    assert.ok(second.errors.some(message => message.includes("more than one top-level \"name\"")));
  } finally {
    rmSync(multiline.dir, { recursive: true, force: true });
    rmSync(repeated.dir, { recursive: true, force: true });
  }
});

test("guard blocks a main entry point that is a symlink to legacy source", () => {
  const dir = mkdtempSync(join(tmpdir(), "eventhub-deploy-guard-"));
  const legacyPath = join(root, "..", "legacy", "vk-mini-app", "worker.js");
  try {
    const link = join(dir, "auth.js");
    symlinkSync(legacyPath, link);
    const configFile = join(dir, "wrangler.toml");
    writeFileSync(configFile, 'name = "eventhub-test"\nmain = "auth.js"\n');
    const result = validateWranglerConfig(configFile);
    assert.equal(result.ok, false);
    assert.ok(result.errors.some(message => message.includes("legacy VK Mini App")));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("guarded deploy script refuses WRANGLER_BIN outside tests", () => {
  const result = spawnSync(process.execPath, [join(root, "scripts", "deploy-worker.mjs"), "wrangler.toml"], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, NODE_ENV: "production", WRANGLER_BIN: "/nonexistent/wrangler-should-not-run" }
  });
  const output = result.stdout + result.stderr;
  assert.equal(result.status, 1);
  assert.match(output, /WRANGLER_BIN is only allowed when NODE_ENV=test/);
  assert.ok(!output.includes("Could not start Wrangler"));
});

test("guarded deploy script starts Wrangler with the allowed config and dry-run flag", () => {
  const dir = mkdtempSync(join(tmpdir(), "eventhub-deploy-fake-"));
  const fake = join(dir, "fake-wrangler.mjs");
  writeFileSync(fake, "#!/usr/bin/env node\nprocess.stdout.write(JSON.stringify(process.argv.slice(2)) + \"\\n\");\n");
  chmodSync(fake, 0o755);
  try {
    const result = spawnSync(process.execPath, [join(root, "scripts", "deploy-worker.mjs"), "wrangler.toml", "--dry-run"], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, NODE_ENV: "test", WRANGLER_BIN: fake }
    });
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /Deploy target verified: eventhub-vk uses auth\.js/);
    const args = JSON.parse(result.stdout.trim().split("\n").at(-1));
    assert.deepEqual(args, ["deploy", "--config", join(root, "wrangler.toml"), "--dry-run"]);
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
  assert.match(result.stdout, /OK: wrangler\.toml deploys eventhub-vk with auth\.js/);
});
