// Verify that the repository Worker configs keep their production entry points.
// Run: node scripts/check-deploy-safety.mjs (or npm run check:deploy from cloudflare/)
import { resolve } from "node:path";
import { checkedConfigs, cloudflareRoot, validateWranglerConfig } from "./deploy-guard.mjs";

let failed = false;
for (const config of Object.keys(checkedConfigs)) {
  const result = validateWranglerConfig(resolve(cloudflareRoot, config));
  if (result.ok) {
    console.log("OK: " + config + " deploys " + result.name + " with " + config.replace(/[^/]+$/, "") + result.main);
  } else {
    failed = true;
    console.error("BLOCKED: " + config + " -> " + result.errors.join(" "));
  }
}

if (failed) {
  console.error("Deploy safety check failed. Fix the Wrangler config before deploying any Worker.");
  process.exit(1);
}
