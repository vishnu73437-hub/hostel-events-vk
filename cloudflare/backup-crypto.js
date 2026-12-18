const encoder = new TextEncoder();
const decoder = new TextDecoder();

function toBase64(bytes) {
  let binary = "";
  const data = new Uint8Array(bytes);
  for (let offset = 0; offset < data.length; offset += 0x8000) {
    binary += String.fromCharCode(...data.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
}

function fromBase64(value) {
  const binary = atob(String(value || ""));
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

function hex(bytes) {
  return [...new Uint8Array(bytes)].map(value => value.toString(16).padStart(2, "0")).join("");
}

async function digest(bytes) {
  return hex(await crypto.subtle.digest("SHA-256", bytes));
}

async function encryptionKey(env) {
  const encoded = env?.BACKUP_ENCRYPTION_KEY;
  if (typeof encoded !== "string" || !encoded.trim()) throw new Error("Backup encryption key is not configured");
  let raw;
  try { raw = fromBase64(encoded.trim()); } catch { throw new Error("Backup encryption key must be valid base64"); }
  if (raw.length !== 32) throw new Error("Backup encryption key must be 32 bytes");
  return crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}

export async function encryptBackup(env, plaintext) {
  const key = await encryptionKey(env);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const additionalData = encoder.encode("EventHubBackup:v1");
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData, tagLength: 128 },
    key,
    encoder.encode(plaintext)
  ));
  const checksum = await digest(ciphertext);
  return {
    format: "eventhub-encrypted-backup",
    version: 1,
    algorithm: "AES-256-GCM",
    keyVersion: String(env.BACKUP_KEY_VERSION || "v1"),
    createdAt: new Date().toISOString(),
    iv: toBase64(iv),
    ciphertext: toBase64(ciphertext),
    ciphertextSha256: checksum
  };
}

export async function decryptBackup(env, envelope) {
  if (!envelope || envelope.format !== "eventhub-encrypted-backup" || envelope.version !== 1 ||
      envelope.algorithm !== "AES-256-GCM" || typeof envelope.ciphertext !== "string" ||
      typeof envelope.iv !== "string" || typeof envelope.ciphertextSha256 !== "string") {
    throw new Error("Unsupported backup envelope");
  }
  const ciphertext = fromBase64(envelope.ciphertext);
  if (await digest(ciphertext) !== envelope.ciphertextSha256) throw new Error("Backup checksum mismatch");
  const iv = fromBase64(envelope.iv);
  if (iv.length !== 12) throw new Error("Invalid backup IV");
  const key = await encryptionKey(env);
  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv, additionalData: encoder.encode("EventHubBackup:v1"), tagLength: 128 },
    key,
    ciphertext
  );
  return decoder.decode(plaintext);
}
