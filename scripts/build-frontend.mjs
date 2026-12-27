// Build the minified, split frontend assets served by EventHub.
// Sources: src/frontend/hostel5.js, src/frontend/hostel5-workspace.js and their CSS files.
// Outputs: assets/hostel5.js, assets/hostel5-workspace.js, assets/hostel5.css, assets/hostel5-workspace.css.
// Run: npm run build:frontend
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";
import { transform } from "esbuild";
import { minify } from "terser";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const targets = [
  { source: "src/frontend/hostel5.js", output: "assets/hostel5.js", type: "js" },
  { source: "src/frontend/hostel5-workspace.js", output: "assets/hostel5-workspace.js", type: "js" },
  { source: "src/frontend/hostel5.css", output: "assets/hostel5.css", type: "css" },
  { source: "src/frontend/hostel5-workspace.css", output: "assets/hostel5-workspace.css", type: "css" }
];

function assertSyntax(code, label) {
  try {
    new vm.Script(code, { filename: label });
  } catch (error) {
    throw new Error(`Minified output is not valid JavaScript (${label}): ${error.message}`);
  }
}

for (const target of targets) {
  const sourcePath = join(root, target.source);
  const outputPath = join(root, target.output);
  const source = await readFile(sourcePath, "utf8");
  let output;
  if (target.type === "js") {
    const result = await minify(source, {
      ecma: 2020,
      compress: { passes: 2 },
      mangle: true,
      format: { comments: false }
    });
    if (typeof result.code !== "string" || !result.code) throw new Error(`Terser produced no output for ${target.source}`);
    assertSyntax(result.code, target.output);
    output = result.code + "\n";
  } else {
    const result = await transform(source, { loader: "css", minify: true, legalComments: "none" });
    output = result.code.trim() + "\n";
  }
  await writeFile(outputPath, output, "utf8");
  const saved = source.length - output.length;
  const percent = source.length ? Math.round((saved / source.length) * 100) : 0;
  console.log(`${target.output}: ${source.length} -> ${output.length} bytes (-${percent}%)`);
}
