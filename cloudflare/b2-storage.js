const encoder = new TextEncoder();

function required(env, name) {
  const value = env?.[name];
  if (typeof value !== "string" || !value.trim()) throw new Error(`Missing B2 configuration: ${name}`);
  return value.trim();
}

function hex(bytes) {
  return [...new Uint8Array(bytes)].map(value => value.toString(16).padStart(2, "0")).join("");
}

function encodePath(value) {
  return String(value).split("/").map(part => encodeURIComponent(part).replace(/[!'()*]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase())).join("/");
}

function encodeQuery(value) {
  return encodeURIComponent(value).replace(/[!'()*]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase());
}

async function hmac(key, value) {
  const imported = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", imported, encoder.encode(value)));
}

async function sha256(value) {
  return hex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}

function safeObjectKey(key) {
  if (typeof key !== "string" || !key || key.length > 900 || key.startsWith("/") || key.includes("\\") ||
      key.split("/").some(part => !part || part === "." || part === "..") || /[\u0000-\u001f\u007f]/.test(key)) {
    throw new Error("Invalid object key");
  }
  return key;
}

/**
 * Create a short-lived S3 Signature V4 URL for a private Backblaze B2 bucket.
 * Configure B2_ENDPOINT (for example https://s3.us-west-004.backblazeb2.com),
 * B2_BUCKET, B2_REGION, B2_KEY_ID and B2_APPLICATION_KEY as Worker secrets/vars.
 */
export async function createB2PresignedUrl(env, { method, key, expiresIn = 300, contentType } = {}) {
  const allowedMethod = ["GET", "PUT", "HEAD", "DELETE"].includes(method);
  if (!allowedMethod) throw new Error("Unsupported S3 method");
  if (!Number.isInteger(expiresIn) || expiresIn < 1 || expiresIn > 900) throw new Error("URL expiry must be between 1 and 900 seconds");
  const objectKey = safeObjectKey(key);
  const endpoint = new URL(required(env, "B2_ENDPOINT"));
  if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) {
    throw new Error("B2_ENDPOINT must be a clean HTTPS endpoint");
  }
  const bucket = required(env, "B2_BUCKET");
  const region = required(env, "B2_REGION");
  const accessKey = required(env, "B2_KEY_ID");
  const secretKey = required(env, "B2_APPLICATION_KEY");
  const host = endpoint.host;
  const canonicalUri = "/" + encodePath(bucket) + "/" + encodePath(objectKey);
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const scope = `${dateStamp}/${region}/s3/aws4_request`;
  const params = {
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${accessKey}/${scope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(expiresIn),
    "X-Amz-SignedHeaders": contentType && method === "PUT" ? "content-type;host" : "host"
  };
  const canonicalQuery = Object.entries(params).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([k, v]) => `${encodeQuery(k)}=${encodeQuery(v)}`).join("&");
  const canonicalHeaders = contentType && method === "PUT" ? `content-type:${contentType.trim()}\nhost:${host}\n` : `host:${host}\n`;
  const signedHeaders = params["X-Amz-SignedHeaders"];
  const canonicalRequest = [method, canonicalUri, canonicalQuery, canonicalHeaders, signedHeaders, "UNSIGNED-PAYLOAD"].join("\n");
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, await sha256(canonicalRequest)].join("\n");
  const kDate = await hmac(encoder.encode("AWS4" + secretKey), dateStamp);
  const kRegion = await hmac(kDate, region);
  const kService = await hmac(kRegion, "s3");
  const kSigning = await hmac(kService, "aws4_request");
  const signature = hex(await hmac(kSigning, stringToSign));
  return `${endpoint.origin}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}

export { safeObjectKey };
