import test from "node:test";
import assert from "node:assert/strict";
import {
  decodeBase32,
  decryptTotpSecret,
  encodeBase32,
  encryptTotpSecret,
  totpAt,
  verifyTotp
} from "../mfa-crypto.js";

test("Base32 round-trip preserves authenticator seed bytes", () => {
  const seed = Uint8Array.from({ length: 20 }, (_, index) => index * 7);
  assert.deepEqual(decodeBase32(encodeBase32(seed)), seed);
});

test("RFC 6238 SHA-1 vector is supported", async () => {
  const secret = new TextEncoder().encode("12345678901234567890");
  assert.equal(await totpAt(secret, 1, 8), "94287082");
  assert.equal(await totpAt(secret, 1), "287082");
});

test("TOTP accepts a small clock skew and rejects replay", async () => {
  const secret = new TextEncoder().encode("12345678901234567890");
  const nowMs = 59_000;
  const counter = 1;
  const token = await totpAt(secret, counter);
  assert.equal(await verifyTotp(secret, token, null, nowMs, 1), counter);
  assert.equal(await verifyTotp(secret, token, counter, nowMs, 1), null);
  assert.equal(await verifyTotp(secret, "000000", null, nowMs, 1), null);
});

test("TOTP encryption binds the ciphertext to the account identity", async () => {
  const secret = crypto.getRandomValues(new Uint8Array(20));
  const key = "test-only-mfa-encryption-secret-that-is-long-enough";
  const encrypted = await encryptTotpSecret(key, "account-a", secret);
  assert.deepEqual(await decryptTotpSecret(key, "account-a", encrypted), secret);
  await assert.rejects(() => decryptTotpSecret(key, "account-b", encrypted));
  await assert.rejects(() => decryptTotpSecret("different-test-key-material-123456", "account-a", encrypted));
});
