import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createContext, runInContext } from "node:vm";
import { readFrontendSource } from "../../scripts/frontend-source.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const source = readFrontendSource().split("\n/* Workspace module")[0];

function extractFunctions() {
  const start = source.indexOf("function sessionToken()");
  const marker = "function clearSessionCache()";
  const markerIndex = source.indexOf(marker, start);
  // find the matching closing brace of clearSessionCache
  let i = source.indexOf("{", markerIndex);
  let depth = 0;
  for (; i < source.length; i++) {
    const ch = source[i];
    if (ch === "{") depth++;
    else if (ch === "}") { depth--; if (depth === 0) { i++; break; } }
  }
  return source.slice(start, i);
}

function makeEnvWithStores(localStore, sessionStore) {
  const broadcastMessages = [];
  const ctx = createContext({
    console,
    Date,
    JSON,
    Math,
    window: { clearInterval() {}, setInterval() {}, setTimeout(cb, ms) { cb(); return 1; }, clearTimeout() {} },
    document: { hidden: false, addEventListener() {} },
    BroadcastChannel: class {
      constructor(name) { this.name = name; }
      postMessage(m) { broadcastMessages.push(m); }
      close() {}
    },
    sessionStorage: {
      getItem(k) { return sessionStore.has(k) ? sessionStore.get(k) : null; },
      setItem(k, v) { sessionStore.set(k, String(v)); },
      removeItem(k) { sessionStore.delete(k); }
    },
    localStorage: {
      getItem(k) { return localStore.has(k) ? localStore.get(k) : null; },
      setItem(k, v) { localStore.set(k, String(v)); },
      removeItem(k) { localStore.delete(k); }
    },
    state: { account: null, roles: [] },
    render() {},
    refreshSession() { return Promise.resolve(true); },
    startSessionKeepAlive() {},
    stopSessionKeepAlive() {},
    sessionSyncChannel: null
  });
  runInContext(extractFunctions(), ctx);
  return ctx;
}

function makeEnvFromStores(localStore, sessionStore) {
  return makeEnvWithStores(localStore, sessionStore);
}

function makeEnv(token = "tok-1") {
  const sessionStore = new Map();
  const localStore = new Map();
  const broadcastMessages = [];
  const ctx = createContext({
    console,
    Date,
    JSON,
    Math,
    window: { clearInterval() {}, setInterval() {}, setTimeout(cb, ms) { cb(); return 1; }, clearTimeout() {} },
    document: { hidden: false, addEventListener() {} },
    BroadcastChannel: class {
      constructor(name) { this.name = name; }
      postMessage(m) { broadcastMessages.push(m); }
      close() {}
    },
    sessionStorage: {
      getItem(k) { return sessionStore.has(k) ? sessionStore.get(k) : null; },
      setItem(k, v) { sessionStore.set(k, String(v)); },
      removeItem(k) { sessionStore.delete(k); }
    },
    localStorage: {
      getItem(k) { return localStore.has(k) ? localStore.get(k) : null; },
      setItem(k, v) { localStore.set(k, String(v)); },
      removeItem(k) { localStore.delete(k); }
    },
    state: { account: null, roles: [] },
    render() {},
    refreshSession() { return Promise.resolve(true); },
    startSessionKeepAlive() {},
    stopSessionKeepAlive() {},
    sessionSyncChannel: null
  });
  // seed access token in persistent storage
  ctx.localStorage.setItem("eventhub-access-token", token);
  runInContext(extractFunctions(), ctx);
  return { ctx, sessionStore, localStore, broadcastMessages };
}

test("session cache: write then read returns minimal account and roles", () => {
  const { ctx } = makeEnv("tok-1");
  const account = { id: "u1", email: "a@b.com", fullName: "Alice", phone: "+1", language: "en", secret: "should-not-leak" };
  ctx.writeSessionCache(account, ["admin"]);
  const cached = ctx.readSessionCache();
  assert.ok(cached);
  assert.equal(cached.version, 2);
  assert.equal(cached.token, "tok-1");
  assert.equal(cached.account.id, "u1");
  assert.equal(cached.account.email, "a@b.com");
  assert.equal(cached.account.fullName, "Alice");
  assert.equal(cached.account.phone, "+1");
  assert.equal(cached.account.language, "en");
  assert.equal(cached.account.secret, undefined);
  assert.deepEqual(cached.roles, ["admin"]);
});

test("session cache: read returns null when token changed", () => {
  const { ctx, localStore } = makeEnv("tok-1");
  ctx.writeSessionCache({ id: "u1", email: "a@b.com" }, []);
  // simulate token change
  localStore.set("eventhub-access-token", "tok-2");
  assert.equal(ctx.readSessionCache(), null);
});

test("session cache: stale cache (older than 7 days) is cleared", () => {
  const { ctx, localStore } = makeEnv("tok-1");
  const stale = { version: 2, token: "tok-1", account: { id: "u1" }, roles: [], at: Date.now() - 604800001 };
  localStore.set("eventhub-session-cache", JSON.stringify(stale));
  assert.equal(ctx.readSessionCache(), null);
  assert.equal(localStore.has("eventhub-session-cache"), false);
});

test("session cache: clearSessionCache removes entry", () => {
  const { ctx, localStore } = makeEnv("tok-1");
  ctx.writeSessionCache({ id: "u1" }, []);
  assert.ok(localStore.has("eventhub-session-cache"));
  ctx.clearSessionCache();
  assert.equal(localStore.has("eventhub-session-cache"), false);
});

test("session cache: write broadcasts a refresh sync", () => {
  const { ctx, broadcastMessages } = makeEnv("tok-1");
  ctx.writeSessionCache({ id: "u1" }, []);
  assert.ok(broadcastMessages.some(m => m && m.reason === "refresh"));
});

test("session cache: saveSessionToken clears cache and broadcasts login/logout", () => {
  const { ctx, localStore, broadcastMessages } = makeEnv("tok-1");
  ctx.writeSessionCache({ id: "u1" }, []);
  ctx.saveSessionToken("tok-2");
  assert.equal(localStore.get("eventhub-access-token"), "tok-2");
  assert.equal(localStore.has("eventhub-session-cache"), false);
  assert.ok(broadcastMessages.some(m => m && m.reason === "login"));
});

test("session cache: token survives a restart through localStorage", () => {
  const { ctx, localStore } = makeEnv("tok-1");
  assert.equal(ctx.sessionToken(), "tok-1");
  assert.equal(localStore.has("eventhub-session-cache"), false);
  ctx.writeSessionCache({ id: "u1", email: "a@b.com" }, ["participant"]);
  const reopened = makeEnvFromStores(localStore, new Map());
  assert.equal(reopened.sessionToken(), "tok-1");
  assert.ok(reopened.readSessionCache());
});

test("session cache: legacy sessionStorage token migrates to localStorage", () => {
  const localStore = new Map();
  const sessionStore = new Map([["eventhub-access-token", "tok-legacy"]]);
  const ctx = makeEnvWithStores(localStore, sessionStore);
  assert.equal(ctx.sessionToken(), "tok-legacy");
  assert.equal(localStore.get("eventhub-access-token"), "tok-legacy");
});