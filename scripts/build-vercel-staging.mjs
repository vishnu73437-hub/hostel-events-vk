import { readFile, mkdir, writeFile } from "node:fs/promises";

const source = await readFile(new URL("../cloudflare/login.js", import.meta.url), "utf8");
const match = source.match(/^export const LOGIN_HTML = String\.raw\x60([\s\S]*)\x60;\s*$/m);
if (!match) throw new Error("Could not extract the maintained EventHub login page.");

const html = match[1];
await mkdir("dist", { recursive: true });
await writeFile("dist/index.html", html);
await writeFile("dist/404.html", html);
console.log("Built live EventHub login frontend for the protected staging host.");
