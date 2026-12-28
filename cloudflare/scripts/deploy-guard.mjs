// Safety checks for EventHub Worker deployments.
// Eventhub-vk must keep main = "auth.js"; legacy VK Mini App source must never deploy.
import { existsSync, readFileSync, realpathSync } from "node:fs";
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

function realPathOrSelf(target) {
  try { return realpathSync(target); } catch { return target; }
}

function readTopLevelKeys(text) {
  const values = {};
  const duplicates = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    if (line.startsWith("[")) break;
    const match = line.match(/^(name|main)\s*=\s*["']([^"']*)["']/);
    if (!match) continue;
    if (Object.hasOwn(values, match[1])) duplicates.push(match[1]);
    values[match[1]] = match[2].trim();
  }
  return { values, duplicates };
}

export function validateWranglerConfig(configPath) {
  const configFile = resolve(configPath);
  if (!existsSync(configFile)) {
    return { ok: false, configFile, name: "", main: "", mainFile: "", errors: ["Wrangler config not found: " + configFile] };
  }
  const { values, duplicates } = readTopLevelKeys(readFileSync(configFile, "utf8"));
  const { name = "", main = "" } = values;
  const mainFile = main ? resolve(dirname(configFile), main) : "";
  const realMainFile = mainFile ? realPathOrSelf(mainFile) : "";
  const realLegacyRoot = realPathOrSelf(legacyRoot);
  const realAuthEntrypoint = realPathOrSelf(authEntrypoint);
  const errors = [];
  if (!name) errors.push("Missing top-level Worker name.");
  if (!main) errors.push("Missing top-level main entry point.");
  for (const key of duplicates) {
    errors.push("Refusing config with more than one top-level \"" + key + "\" value.");
  }
  if (main && !existsSync(mainFile)) errors.push("Main entry point not found: " + mainFile);
  if (realMainFile && (realMainFile === realLegacyRoot || realMainFile.startsWith(realLegacyRoot + sep))) {
    errors.push("Refusing to deploy legacy VK Mini App source from legacy/vk-mini-app.");
  }
  if (name === "eventhub-vk" && realMainFile && realMainFile !== realAuthEntrypoint) {
    errors.push("Refusing to deploy " + name + " with \"" + main + "\": its entry point must be auth.js.");
  }
  const rel = relative(cloudflareRoot, configFile).split(sep).join("/");
  const expected = checkedConfigs[rel];
  if (expected) {
    if (name !== expected.name) errors.push("Expected Worker name \"" + expected.name + "\" in " + rel + ", found \"" + name + "\".");
    if (realMainFile !== realPathOrSelf(resolve(cloudflareRoot, expected.entry))) {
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
