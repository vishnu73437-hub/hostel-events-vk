import test from "node:test";
import assert from "node:assert/strict";
import { encryptBackup, decryptBackup } from "../backup-crypto.js";

const env = { BACKUP_ENCRYPTION_KEY: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=", BACKUP_KEY_VERSION: "v1" };

test("AES-256-GCM backup round-trips and does not expose plaintext", async () => {
  const plaintext = JSON.stringify({ format: "eventhub-d1-backup", tables: [{ name: "accounts", rows: [{ email: "private@example.test" }] }] });
  const envelope = await encryptBackup(env, plaintext);
  assert.equal(envelope.algorithm, "AES-256-GCM");
  assert.notEqual(envelope.ciphertext, plaintext);
  assert.equal(await decryptBackup(env, envelope), plaintext);
});

test("backup encryption rejects missing or invalid keys", async () => {
  await assert.rejects(() => encryptBackup({}, "payload"), /not configured/);
  await assert.rejects(() => encryptBackup({ BACKUP_ENCRYPTION_KEY: "c2hvcnQ=" }, "payload"), /32 bytes/);
});

test("backup decryption rejects tampered ciphertext and wrong keys", async () => {
  const envelope = await encryptBackup(env, "sensitive backup payload");
  const tampered = { ...envelope, ciphertext: envelope.ciphertext.slice(0, -4) + "AAAA" };
  await assert.rejects(() => decryptBackup(env, tampered), /checksum mismatch/);
  await assert.rejects(() => decryptBackup({ BACKUP_ENCRYPTION_KEY: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=" }, envelope));
});
