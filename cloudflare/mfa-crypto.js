const encoder = new TextEncoder();
const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function toBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value) {
  const raw = String(value || "").replace(/-/g, "+").replace(/_/g, "/");
  const padded = raw + "=".repeat((4 - raw.length % 4) % 4);
  return Uint8Array.from(atob(padded), character => character.charCodeAt(0));
}

export function encodeBase32(bytes) {
  let output = "";
  let buffer = 0;
  let bits = 0;
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32[(buffer >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += BASE32[(buffer << (5 - bits)) & 31];
  return output;
}

export function decodeBase32(value) {
  const input = String(value || "").toUpperCase().replace(/[=\\s-]/g, "");
  if (!input || /[^A-Z2-7]/.test(input)) throw new Error("Invalid Base32 secret.");
  let output = [];
  let buffer = 0;
  let bits = 0;
  for (const character of input) {
    buffer = (buffer << 5) | BASE32.indexOf(character);
    bits += 5;
    if (bits >= 8) {
      output.push((buffer >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(output);
}

export async function totpAt(secret, counter, digits = 6) {
  if (!(secret instanceof Uint8Array) || secret.length < 16) throw new Error("TOTP secret is too short.");
  if (!Number.isSafeInteger(counter) || counter < 0) throw new Error("Invalid TOTP counter.");
  const counterBytes = new Uint8Array(8);
  let value = BigInt(counter);
  for (let i = 7; i >= 0; i--) {
    counterBytes[i] = Number(value & 255n);
    value >>= 8n;
  }
  const key = await crypto.subtle.importKey("raw", secret, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const hmac = new Uint8Array(await crypto.subtle.sign("HMAC", key, counterBytes));
  const offset = hmac[hmac.length - 1] & 15;
  const binary = ((hmac[offset] & 127) << 24) | ((hmac[offset + 1] & 255) << 16) |
    ((hmac[offset + 2] & 255) << 8) | (hmac[offset + 3] & 255);
  return String(binary % (10 ** digits)).padStart(digits, "0");
}

export async function verifyTotp(secret, token, lastCounter = null, nowMs = Date.now(), window = 1) {
  if (!/^\\d{6}$/.test(String(token || ""))) return null;
  const current = Math.floor(nowMs / 30000);
  const last = Number.isSafeInteger(lastCounter) ? lastCounter : -1;
  for (let offset = -window; offset <= window; offset++) {
    const counter = current + offset;
    if (counter <= last || counter < 0) continue;
    if (await totpAt(secret, counter) === token) return counter;
  }
  return null;
}

async function deriveEncryptionKey(keyMaterial) {
  const material = String(keyMaterial || "");
  if (material.length < 32) throw new Error("MFA_ENCRYPTION_KEY must contain at least 32 characters.");
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(material));
  return crypto.subtle.importKey("raw", digest, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}

export async function encryptTotpSecret(keyMaterial, accountId, secretBytes) {
  const key = await deriveEncryptionKey(keyMaterial);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: encoder.encode(String(accountId)), tagLength: 128 },
    key,
    secretBytes
  );
  return "v1." + toBase64Url(iv) + "." + toBase64Url(new Uint8Array(ciphertext));
}

export async function decryptTotpSecret(keyMaterial, accountId, stored) {
  const [version, ivText, ciphertextText, extra] = String(stored || "").split(".");
  if (version !== "v1" || !ivText || !ciphertextText || extra !== undefined) throw new Error("Invalid encrypted TOTP secret.");
  const key = await deriveEncryptionKey(keyMaterial);
  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromBase64Url(ivText), additionalData: encoder.encode(String(accountId)), tagLength: 128 },
    key,
    fromBase64Url(ciphertextText)
  );
  return new Uint8Array(plaintext);
}
