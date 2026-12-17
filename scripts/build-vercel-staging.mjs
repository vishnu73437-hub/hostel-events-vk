import { mkdir, copyFile } from "node:fs/promises";

// Publish the maintained KSMU Hostel 5 homepage from the repository root.
// The previous build copied cloudflare/login.js, which silently replaced the
// intended homepage with the EventHub login screen.
await mkdir("dist", { recursive: true });
await copyFile("index.html", "dist/index.html");
console.log("Built KSMU Hostel 5 homepage.");
