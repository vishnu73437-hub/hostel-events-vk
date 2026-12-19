import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { deflateSync } from "node:zlib";

const outputDir = path.resolve(process.argv[2] || "assets");
const supersample = 3;
const background = [40, 79, 61, 255];
const foreground = [245, 244, 239, 255];
const accent = [198, 213, 195, 255];
const five = [
  [33, 26], [95, 26], [95, 42], [50, 42], [50, 56], [73, 56],
  [84, 58], [94, 64], [100, 72], [103, 81], [103, 87], [101, 94],
  [97, 100], [89, 105], [78, 108], [34, 108], [34, 92], [74, 92],
  [81, 90], [85, 86], [87, 82], [85, 78], [82, 75], [77, 73], [33, 73]
];

function insidePolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    const crosses = (yi > y) !== (yj > y) &&
      x < ((xj - xi) * (y - yi)) / ((yj - yi) || Number.EPSILON) + xi;
    if (crosses) inside = !inside;
  }
  return inside;
}

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  crcTable[n] = c >>> 0;
}
function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const typeBytes = Buffer.from(type, "ascii");
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([typeBytes, data])), 0);
  return Buffer.concat([length, typeBytes, data, checksum]);
}
function makeIcon(size) {
  const highSize = size * supersample;
  const high = Buffer.alloc(highSize * highSize * 4);
  for (let y = 0; y < highSize; y++) {
    for (let x = 0; x < highSize; x++) {
      const vx = (x + 0.5) * 128 / highSize;
      const vy = (y + 0.5) * 128 / highSize;
      const color = insidePolygon(vx, vy, five) ? foreground :
        (vx >= 92 && vx <= 108 && vy >= 18 && vy <= 23 ? accent : background);
      const offset = (y * highSize + x) * 4;
      high[offset] = color[0];
      high[offset + 1] = color[1];
      high[offset + 2] = color[2];
      high[offset + 3] = color[3];
    }
  }
  const pixels = Buffer.alloc(size * size * 4);
  const samples = supersample * supersample;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const sum = [0, 0, 0, 0];
      for (let sy = 0; sy < supersample; sy++) {
        for (let sx = 0; sx < supersample; sx++) {
          const offset = (((y * supersample + sy) * highSize) + (x * supersample + sx)) * 4;
          for (let channel = 0; channel < 4; channel++) sum[channel] += high[offset + channel];
        }
      }
      const target = (y * size + x) * 4;
      for (let channel = 0; channel < 4; channel++) pixels[target + channel] = Math.round(sum[channel] / samples);
    }
  }
  const stride = size * 4;
  const raw = Buffer.alloc(size * (stride + 1));
  for (let y = 0; y < size; y++) pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", header),
    pngChunk("IDAT", deflateSync(raw, { level: 9 })),
    pngChunk("IEND", Buffer.alloc(0))
  ]);
}
await mkdir(outputDir, { recursive: true });
for (const size of [180, 192, 512]) {
  const file = path.join(outputDir, `pwa-icon-${size}.png`);
  await writeFile(file, makeIcon(size));
  process.stdout.write(`Generated ${file}\n`);
}
