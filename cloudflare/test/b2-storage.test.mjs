import test from "node:test";
import assert from "node:assert/strict";
import { safeObjectKey, createB2PresignedUrl } from "../b2-storage.js";

test("rejects unsafe object keys", () => {
  for (const key of ["", "/absolute", "../escape", "a/../b", "a\\\\b", "a//b"]) {
    assert.throws(() => safeObjectKey(key), /Invalid object key/);
  }
  assert.equal(safeObjectKey("events/42/poster.webp"), "events/42/poster.webp");
});

test("requires complete B2 configuration", async () => {
  await assert.rejects(() => createB2PresignedUrl({}, { method: "GET", key: "events/1/a.jpg" }), /B2_ENDPOINT/);
});

test("validates method, expiry and endpoint before signing", async () => {
  const env = {
    B2_ENDPOINT: "https://s3.us-west-004.backblazeb2.com",
    B2_BUCKET: "eventhub-private",
    B2_REGION: "us-west-004",
    B2_KEY_ID: "test-key",
    B2_APPLICATION_KEY: "test-secret"
  };
  await assert.rejects(() => createB2PresignedUrl(env, { method: "POST", key: "a" }), /Unsupported S3 method/);
  await assert.rejects(() => createB2PresignedUrl(env, { method: "GET", key: "a", expiresIn: 3600 }), /expiry/);
  await assert.rejects(() => createB2PresignedUrl({ ...env, B2_ENDPOINT: "http://example.com" }, { method: "GET", key: "a" }), /HTTPS/);
});

test("creates a short-lived signed URL without exposing the secret key", async () => {
  const env = {
    B2_ENDPOINT: "https://s3.us-west-004.backblazeb2.com",
    B2_BUCKET: "eventhub-private",
    B2_REGION: "us-west-004",
    B2_KEY_ID: "test-key",
    B2_APPLICATION_KEY: "test-secret"
  };
  const url = new URL(await createB2PresignedUrl(env, { method: "GET", key: "events/42/poster.webp" }));
  assert.equal(url.hostname, "s3.us-west-004.backblazeb2.com");
  assert.match(url.pathname, /eventhub-private\\/events\\/42\\/poster.webp/);
  assert.equal(url.searchParams.get("X-Amz-Expires"), "300");
  assert.ok(url.searchParams.get("X-Amz-Signature"));
  assert.equal(url.href.includes("test-secret"), false);
});

test("supports signed HEAD and DELETE requests", async () => {
  const env = {
    B2_ENDPOINT: "https://s3.eu-central-003.backblazeb2.com",
    B2_BUCKET: "eventhub-private",
    B2_REGION: "eu-central-003",
    B2_KEY_ID: "test-key",
    B2_APPLICATION_KEY: "test-secret"
  };
  for (const method of ["HEAD", "DELETE"]) {
    const url = new URL(await createB2PresignedUrl(env, { method, key: "eventhub/test.txt" }));
    assert.equal(url.searchParams.get("X-Amz-SignedHeaders"), "host");
    assert.ok(url.searchParams.get("X-Amz-Signature"));
    assert.match(url.searchParams.get("X-Amz-Date"), /^\\d{8}T\\d{6}Z$/);
  }
});
