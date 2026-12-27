// Shared reader for the readable frontend sources. Contract tests check the
// source before minification; the browser uses the minified files in assets/.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));

export function readFrontendSource() {
  return [
    readFileSync(join(repoRoot, "src", "frontend", "hostel5.js"), "utf8"),
    readFileSync(join(repoRoot, "src", "frontend", "hostel5-workspace.js"), "utf8")
  ].join("\n");
}

export function readFrontendCss() {
  return [
    readFileSync(join(repoRoot, "src", "frontend", "hostel5.css"), "utf8"),
    readFileSync(join(repoRoot, "src", "frontend", "hostel5-workspace.css"), "utf8")
  ].join("\n");
}
