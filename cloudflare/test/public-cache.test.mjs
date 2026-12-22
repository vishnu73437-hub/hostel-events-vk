import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const worker = readFileSync(new URL("../web-api/worker.js", import.meta.url), "utf8");

test("public catalogue edge cache is limited to anonymous GET requests", () => {
  assert.match(worker, /async function cachedPublicJson\(request,cachePath,load\)/);
  assert.match(worker, /request\.method!==\"GET\"\|\|request\.headers\.has\(\"Authorization\"\)\|\|request\.headers\.has\(\"Cookie\"\)/);
  assert.match(worker, /headers\.set\(\"Cache-Control\",\"public, max-age=15\"\)/);
  assert.match(worker, /headers\.set\(\"Cache-Control\",\"no-store\"\)/);
});

test("only public events and announcements use the short-lived cache", () => {
  assert.match(worker, /cachedPublicJson\(request,\"\/api\/public\/events\"/);
  assert.match(worker, /cachedPublicJson\(request,\"\/api\/public\/announcements\"/);
  assert.match(worker, /if\(path===\"\/api\/public\/events\"&&method===\"GET\"\)/);
  assert.match(worker, /if\(path===\"\/api\/public\/announcements\"&&method===\"GET\"\)/);
});
