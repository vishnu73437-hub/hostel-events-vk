import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { webcrypto } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { readFrontendSource } from "../../scripts/frontend-source.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const auth = readFileSync(join(root, "auth.js"), "utf8");
const api = readFileSync(join(root, "web-api/worker.js"), "utf8");
const frontend = readFrontendSource();
const migration = readFileSync(join(root, "migrations", "0032_vk_mini_app_auth.sql"), "utf8");
const cryptoApi = globalThis.crypto || webcrypto;
const encoder = new TextEncoder();
const toBase64Url = bytes => Buffer.from(bytes).toString("base64url");

const start = auth.indexOf("function vkConstantTimeEqual");
const end = auth.indexOf("async function vkRequireRecentOwnerMfa", start);
assert.ok(start >= 0 && end > start, "VK launch verification helpers must exist");
const verifierSource = auth.slice(start, end);
const verifyVkLaunchParams = new Function("encoder", "b64url", "crypto", verifierSource + "; return verifyVkLaunchParams;")(
  encoder, toBase64Url, cryptoApi
);

async function signedLaunch(extra = {}) {
  const values = {
    vk_app_id: "54902627",
    vk_ts: String(Math.floor(Date.now() / 1000)),
    vk_user_id: "123456789",
    vk_first_name: "Test",
    vk_last_name: "Participant",
    ...extra
  };
  const ordered = Object.entries(values).sort(([a], [b]) => a.localeCompare(b));
  const canonical = new URLSearchParams(ordered).toString();
  const key = await cryptoApi.subtle.importKey("raw", encoder.encode("test-vk-secret"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = toBase64Url(await cryptoApi.subtle.sign("HMAC", key, encoder.encode(canonical)));
  const params = new URLSearchParams(ordered);
  params.append("sign", signature);
  return params.toString();
}

test("VK launch signature verifies the exact signed vk_ parameter set and configured app ID", async () => {
  const params = await signedLaunch();
  const result = await verifyVkLaunchParams(params, { VK_APP_ID: "54902627", VK_APP_SECRET: "test-vk-secret" });
  assert.equal(result.subject, "123456789");
  assert.equal(result.suggestedName, "Test Participant");
  assert.equal(await verifyVkLaunchParams(params, { VK_APP_ID: "00000000", VK_APP_SECRET: "test-vk-secret" }), null);
});

test("VK launch verifier rejects tampering, duplicate keys and expired launch timestamps", async () => {
  const valid = await signedLaunch();
  const tampered = new URLSearchParams(valid);
  tampered.set("vk_user_id", "987654321");
  assert.equal(await verifyVkLaunchParams(tampered.toString(), { VK_APP_ID: "54902627", VK_APP_SECRET: "test-vk-secret" }), null);

  const duplicate = valid + "&vk_user_id=987654321";
  assert.equal(await verifyVkLaunchParams(duplicate, { VK_APP_ID: "54902627", VK_APP_SECRET: "test-vk-secret" }), null);

  const expired = await signedLaunch({ vk_ts: String(Math.floor(Date.now() / 1000) - 601) });
  assert.equal(await verifyVkLaunchParams(expired, { VK_APP_ID: "54902627", VK_APP_SECRET: "test-vk-secret" }), null);
});

test("VK launch replay reservation is persisted before returning identity or registration flows", () => {
  assert.match(migration, /CREATE TABLE IF NOT EXISTS account_vk_launch_replays/);
  assert.match(auth, /INSERT INTO account_vk_launch_replays[\s\S]*?ON CONFLICT\(launch_hash\) DO NOTHING/);
  assert.match(auth, /These VK launch parameters have already been used/);
});

test("VK returning-user login uses the existing provider session helper and owner MFA gate", () => {
  assert.match(auth, /provider='vk' AND i\.provider_subject=\?/);
  assert.match(auth, /createProviderSessionJson\(identity\.id,identity\.email,request,env\)/);
  assert.match(auth, /async function ownerMfaGate\(/);
  assert.match(auth, /if\(mfa\)return mfa/);
  assert.match(auth, /MFA_STEP_UP_REQUIRED/);
});

test("VK account linking requires an authenticated EventHub session and never links by email", () => {
  assert.match(auth, /async function vkLinkPendingRegistration\(data,request,env\)/);
  assert.match(auth, /const account=await accountFromSession\(request,env\)/);
  assert.match(auth, /INSERT INTO account_identities\(id,account_id,provider,provider_subject,provider_email,created_at\) VALUES\(\?,\?,'vk',\?,NULL,\?\)/);
  const linkHelper = auth.slice(auth.indexOf("async function vkLinkIdentity"), auth.indexOf("async function vkLaunch"));
  assert.doesNotMatch(linkHelper, /provider_email\s*=|accounts WHERE email|JOIN accounts.*email/i);
  assert.match(auth, /This VK identity is already linked to another EventHub account/);
});

test("new VK accounts remain pending until email verification and receive no role grants", () => {
  assert.match(migration, /CREATE TABLE IF NOT EXISTS account_vk_registrations/);
  assert.match(auth, /async function vkRegistrationStart\(/);
  assert.match(auth, /async function vkRegistrationVerify\(/);
  assert.match(auth, /code_expires_at/);
  assert.match(auth, /status,preferred_language,created_at,updated_at,full_name,phone\) VALUES\(\?,\?,\?,\?, 'active'/);
  const vkHandlers = auth.slice(auth.indexOf("async function verifyVkLaunchParams"), auth.indexOf("export async function handleAccountAuth"));
  assert.doesNotMatch(vkHandlers, /INSERT INTO eventhub_web_roles|INSERT INTO account_roles|super_admin/i);
  assert.match(auth, /EMAIL_EXISTS/);
  assert.match(auth, /Accounts are never merged by email/);
});

test("Web API auth proxy exposes only the intended VK POST routes", () => {
  for (const route of ["vk/launch", "vk/register", "vk/verify", "vk/link"]) assert.ok(api.includes('"'+route+'"'));
  assert.ok(api.includes('const expectedMethod=oauthRedirect?"GET":"POST"'));
  assert.match(api, /if\(authorization&&\/\^Bearer/);
});

test("frontend completes VK registration, preserves pending link state and calls authenticated link after sign-in", () => {
  assert.match(frontend, /EventHubVK/);
  assert.match(frontend, /\/auth\/vk\/launch/);
  assert.match(frontend, /accountRequest\("vk\/register"/);
  assert.match(frontend, /accountRequest\("vk\/verify"/);
  assert.match(frontend, /apiRequest\("\/auth\/vk\/link"/);
  assert.match(frontend, /completePendingVkLink\(\)/);
});
