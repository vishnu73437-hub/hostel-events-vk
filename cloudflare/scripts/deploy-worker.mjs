// Guarded Worker deployment. Usage:
//   node scripts/deploy-worker.mjs wrangler.toml [--dry-run]
//   node scripts/deploy-worker.mjs web-api/wrangler.toml
// Only the known configs in deploy-guard.mjs are allowed, and only --dry-run is passed through.
import { spawnSync } from "node:child_process";
import { relative } from "node:path";
import { cloudflareRoot, resolveDeployConfig } from "./deploy-guard.mjs";

const [configArg, ...extraArgs] = process.argv.slice(2);
if (!configArg) {
  console.error("Usage: node scripts/deploy-worker.mjs <wrangler.toml | web-api/wrangler.toml | monitor/wrangler.toml> [--dry-run]");
  process.exit(2);
}
if (extraArgs.some(arg => arg !== "--dry-run")) {
  console.error("Deployment blocked: only the --dry-run flag is allowed. Other Wrangler flags can change the Worker name or config.");
  process.exit(1);
}

const target = resolveDeployConfig(configArg);
if (!target.ok) {
  console.error("Deployment blocked: " + target.errors.join(" "));
  process.exit(1);
}

console.log("Deploy target verified: " + target.name + " uses " + relative(cloudflareRoot, target.mainFile));
const wranglerBin = process.env.WRANGLER_BIN;
if (wranglerBin && process.env.NODE_ENV !== "test") {
  console.error("Deployment blocked: WRANGLER_BIN is only allowed when NODE_ENV=test.");
  process.exit(1);
}
const command = wranglerBin || (process.platform === "win32" ? "npx.cmd" : "npx");
const args = wranglerBin
  ? ["deploy", "--config", target.configFile, ...extraArgs]
  : ["wrangler", "deploy", "--config", target.configFile, ...extraArgs];
const result = spawnSync(command, args, { cwd: cloudflareRoot, stdio: "inherit" });
if (result.error) {
  console.error("Could not start Wrangler (" + command + "): " + result.error.message);
  process.exit(1);
}
process.exit(result.status ?? 1);
