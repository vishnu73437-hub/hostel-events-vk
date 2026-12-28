// Safety checks for EventHub Worker deployments.
// Eventhub-vk must keep main = "auth.js"; legacy VK Mini App source must never deploy.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, relative, resolve, sep } from "node:path";

const cloudflareRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const legacyRoot = resolve(cloudflareRoot, "..", "legacy", "vk-mini-app");
const authEntrypoint = resolve(cloudflareRoot, "auth.js");

// Configs the guarded deploy wrapper accepts. The alternate wrangler-web-api.toml is checked but not deployable.
export const deployConfigs = {
  "wrangler.toml": { name: "eventhub-vk", entry: "auth.js" },
  "web-api/wrangler.toml": { name: "eventhub-web-api", entry: "web-api/worker.js" },
  "monitor/wrangler.toml": { name: "eventhub-platform-monitor", entry: "monitor/worker.js" }
};

export const checkedConfigs = {
  ...deployConfigs,
  "wrangler-web-api.toml": { name: "eventhub-web-api", entry: "web-api/worker.js" }
};

function readTopLevelKeys(text) {
  const values = {};
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    if (line.startsWith("[")) break;
    const match = line.match(/^(name|main)\s*=\s*["']([^"']*)["']/);
    if (match) values[match[1]] = match[2].trim();
  }
  return values;
}

export function validateWranglerConfig(configPath) {
  const configFile = resolve(configPath);
  if (!existsSync(configFile)) {
    return { ok: false, configFile, name: "", main: "", mainFile: "", errors: ["Wrangler config not found: " + configFile] };
  }
  const { name = "", main = "" } = readTopLevelKeys(readFileSync(configFile, "utf8"));
  const mainFile = main ? resolve(dirname(configFile), main) : "";
  const errors = [];
  if (!name) errors.push("Missing top-level Worker name.");
  if (!main) errors.push("Missing top-level main entry point.");
  if (main && !existsSync(mainFile)) errors.push("Main entry point not found: " + mainFile);
  if (mainFile && (mainFile === legacyRoot || mainFile.startsWith(legacyRoot + sep))) {
    errors.push("Refusing to deploy legacy VK Mini App source from legacy/vk-mini-app.");
  }
  if (name === "eventhub-vk" && mainFile && mainFile !== authEntrypoint) {
    errors.push("Refusing to deploy " + name + " with \"" + main + "\": its entry point must be auth.js.");
  }
  const rel = relative(cloudflareRoot, configFile).split(sep).join("/");
  const expected = checkedConfigs[rel];
  if (expected) {
    if (name !== expected.name) errors.push("Expected Worker name \"" + expected.name + "\" in " + rel + ", found \"" + name + "\".");
    if (mainFile !== resolve(cloudflareRoot, expected.entry)) {
      errors.push("Expected entry point \"" + expected.entry + "\" in " + rel + ", found \"" + main + "\".");
    }
  }
  return { ok: errors.length === 0, configFile, name, main, mainFile, errors };
}

export function resolveDeployConfig(configArg) {
  const configFile = resolve(cloudflareRoot, configArg);
  const rel = relative(cloudflareRoot, configFile).split(sep).join("/");
  if (!deployConfigs[rel]) {
    return {
      ok: false,
      configFile,
      name: "",
      main: "",
      mainFile: "",
      errors: ["Refusing to deploy unknown config \"" + configArg + "\". Allowed configs: " + Object.keys(deployConfigs).join(", ")]
    };
  }
  return validateWranglerConfig(configFile);
}

export { cloudflareRoot };
