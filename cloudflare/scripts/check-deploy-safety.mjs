// Verify that the repository Worker configs keep the production entry points.
// Run: node scripts/check-deploy-safety.mjs (or npm run check:deploy from cloudflare/)
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { describeConfig } from "./deploy-guard.mjs";

const cloudflareRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const configs = [
  "wrangler.toml",
  "web-api/wrangler.toml",
  "monitor/wrangler.toml",
  "wrangler-web-api.toml"
];

let failed = false;
for (const config of configs) {
  const result = describeConfig(resolve(cloudflareRoot, config));
  console.log(result.message);
  if (!result.ok) failed = true;
}

if (failed) {
  console.error("Deploy safety check failed. Fix the Wrangler config before deploying any Worker.");
  process.exit(1);
}
