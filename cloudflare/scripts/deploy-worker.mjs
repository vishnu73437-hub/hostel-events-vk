// Guarded Worker deployment. Usage:
//   node scripts/deploy-worker.mjs wrangler.toml [--dry-run] [other wrangler args]
//   node scripts/deploy-worker.mjs web-api/wrangler.toml
// The script validates the Wrangler config first and refuses unsafe targets,
// such as deploying legacy cloudflare/worker.js over eventhub-vk.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, relative, resolve } from "node:path";
import { assertSafeDeployTarget } from "./deploy-guard.mjs";

const cloudflareRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const [configArg, ...extraArgs] = process.argv.slice(2);
if (!configArg) {
  console.error("Usage: node scripts/deploy-worker.mjs <wrangler-config> [wrangler deploy args...]");
  console.error("Examples: wrangler.toml (eventhub-vk), web-api/wrangler.toml (eventhub-web-api), monitor/wrangler.toml");
  process.exit(2);
}

const configFile = resolve(cloudflareRoot, configArg);
let target;
try {
  target = assertSafeDeployTarget(configFile);
} catch (error) {
  console.error("Deployment blocked: " + error.message);
  process.exit(1);
}

console.log("Deploy target verified: " + target.name + " uses " + relative(cloudflareRoot, target.mainFile));
const customWrangler = process.env.WRANGLER_BIN;
const command = customWrangler || (process.platform === "win32" ? "npx.cmd" : "npx");
const commandArgs = customWrangler
  ? ["deploy", "--config", configFile, ...extraArgs]
  : ["wrangler", "deploy", "--config", configFile, ...extraArgs];
const result = spawnSync(command, commandArgs, {
  cwd: cloudflareRoot,
  stdio: "inherit"
});
if (result.error) {
  console.error("Could not start Wrangler (" + command + "): " + result.error.message);
  process.exit(1);
}
process.exit(result.status ?? 1);
