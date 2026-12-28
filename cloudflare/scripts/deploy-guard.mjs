// Shared safety checks that run before any EventHub Worker deployment.
// The live authentication Worker eventhub-vk must keep main = "auth.js".
// The legacy cloudflare/worker.js must never be deployed over it.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, relative, resolve } from "node:path";

export const AUTH_WORKER_NAME = "eventhub-vk";
export const AUTH_ENTRYPOINT = "auth.js";
export const LEGACY_ENTRYPOINT = "worker.js";

const cloudflareRoot = dirname(dirname(fileURLToPath(import.meta.url)));
export const legacyEntrypointPath = resolve(cloudflareRoot, LEGACY_ENTRYPOINT);

function readTomlValue(text, key) {
  const match = text.match(new RegExp("^\\s*" + key + "\\s*=\\s*[\"']([^\"']+)[\"']\\s*(?:#.*)?$", "m"));
  return match ? match[1].trim() : "";
}

export function validateWranglerConfig(configPath) {
  const configFile = resolve(configPath);
  const errors = [];
  if (!existsSync(configFile)) {
    return { ok: false, configFile, name: "", main: "", mainFile: "", errors: ["Wrangler config not found: " + configFile] };
  }
  const text = readFileSync(configFile, "utf8");
  const name = readTomlValue(text, "name");
  const main = readTomlValue(text, "main");
  const mainFile = main ? resolve(dirname(configFile), main) : "";
  if (!name) errors.push("Missing Worker name in " + configFile);
  if (!main) errors.push("Missing Worker entry point (main) in " + configFile);
  if (main && !existsSync(mainFile)) errors.push("Worker entry point not found: " + mainFile);

  if (main && mainFile === legacyEntrypointPath) {
    errors.push("Refusing to deploy legacy cloudflare/worker.js. The active Worker entry points are auth.js, web-api/worker.js and monitor/worker.js.");
  }
  if (name === AUTH_WORKER_NAME && main && resolve(dirname(configFile), main) !== resolve(cloudflareRoot, AUTH_ENTRYPOINT)) {
    errors.push("Refusing to deploy " + configFile + " over " + AUTH_WORKER_NAME + ": main must be \"" + AUTH_ENTRYPOINT + "\" (found \"" + main + "\").");
  }
  return { ok: errors.length === 0, configFile, name, main, mainFile, errors };
}

export function assertSafeDeployTarget(configPath) {
  const result = validateWranglerConfig(configPath);
  if (!result.ok) {
    throw new Error(result.errors.join(" "));
  }
  return result;
}

export function describeConfig(configPath) {
  const result = validateWranglerConfig(configPath);
  const configLabel = relative(cloudflareRoot, result.configFile) || result.configFile;
  if (result.ok) {
    return { ok: true, message: "OK: " + configLabel + " deploys " + result.name + " with entry point " + relative(cloudflareRoot, result.mainFile) };
  }
  return { ok: false, message: "BLOCKED: " + configLabel + " -> " + result.errors.join(" ") };
}
