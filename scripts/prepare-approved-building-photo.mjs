import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const partsDir = join(root, "assets");
const parts = readdirSync(partsDir)
  .filter((name) => /^approved-building-photo\.part-\d+\.b64$/.test(name))
  .sort()
  .map((name) => join("assets", name));

if (parts.length === 0) {
  throw new Error("Approved Hostel 5 building image source parts are missing.");
}

const encoded = parts
  .map((path) => readFileSync(join(root, path), "utf8").replace(/\s+/g, ""))
  .join("");

if (!encoded || encoded.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
  throw new Error("Approved Hostel 5 building image source is incomplete or invalid.");
}

const image = Buffer.from(encoded, "base64");
if (image.length < 10_000 || image.toString("ascii", 0, 4) !== "RIFF" ||
    image.toString("ascii", 8, 12) !== "WEBP") {
  throw new Error("Approved Hostel 5 building image failed its WebP integrity check.");
}

const destination = join(root, "assets", "hostel5-building.webp");
writeFileSync(destination, image);
console.log(`Prepared approved Hostel 5 building photograph: ${image.length} bytes.`);
