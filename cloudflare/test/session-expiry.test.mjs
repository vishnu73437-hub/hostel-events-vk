import test from "node:test";
import assert from "node:assert/strict";
import { computeSessionExpiry, SESSION_TOUCH_INTERVAL_MS, shouldTouchSession } from "../session-expiry.js";

test("sliding expiry: does not slide when more than half the TTL remains", () => {
  const created = 1000;
  const expires = created + 3600; // 1h TTL
  const now = created + 1000; // ~28% elapsed, 72% remains
  const r = computeSessionExpiry(created, expires, now);
  assert.equal(r.originalTtl, 3600);
  assert.equal(r.shouldSlide, false);
  assert.equal(r.nextExpires, expires);
});

test("sliding expiry: slides when less than half the TTL remains", () => {
  const created = 1000;
  const expires = created + 3600;
  const now = created + 2000; // ~44% elapsed... wait 2000/3600=55% elapsed, 45% remains (<50%)
  const r = computeSessionExpiry(created, expires, now);
  assert.equal(r.shouldSlide, true);
  assert.equal(r.nextExpires, now + 3600);
});

test("sliding expiry: boundary at exactly half TTL does not slide", () => {
  const created = 1000;
  const expires = created + 3600;
  const now = created + 1800; // exactly half
  const r = computeSessionExpiry(created, expires, now);
  // remaining = 1800, half of 3600 = 1800; condition is remaining < half, so 1800 < 1800 false
  assert.equal(r.shouldSlide, false);
});

test("sliding expiry: clamps original TTL to at least 300 seconds", () => {
  const created = 1000;
  const expires = created + 100; // 100s TTL
  const now = created + 90;
  const r = computeSessionExpiry(created, expires, now);
  assert.equal(r.originalTtl, 300);
});

test("sliding expiry: falls back to 24h TTL when created is missing", () => {
  const expires = 5000;
  const now = 4000;
  const r = computeSessionExpiry(null, expires, now);
  assert.equal(r.originalTtl, 86400);
  assert.equal(r.remaining, 1000);
});

test("sliding expiry: nextExpires extends by originalTtl on slide", () => {
  const created = 0;
  const expires = 10000;
  const now = 9000; // remaining 1000 < 5000
  const r = computeSessionExpiry(created, expires, now);
  assert.equal(r.shouldSlide, true);
  assert.equal(r.nextExpires, 9000 + 10000);
});

test("sliding expiry: expired session (remaining negative) slides", () => {
  const created = 0;
  const expires = 1000;
  const now = 2000;
  const r = computeSessionExpiry(created, expires, now);
  assert.equal(r.shouldSlide, true);
  assert.equal(r.remaining, -1000);
});

test("session touch throttle: last_seen_at is written at most once per 60 minutes", () => {
  assert.equal(SESSION_TOUCH_INTERVAL_MS, 60 * 60 * 1000);
  const now = 10 * 60 * 60 * 1000;
  assert.equal(shouldTouchSession(null, now), true);
  assert.equal(shouldTouchSession(new Date(now - 59 * 60 * 1000).toISOString(), now), false);
  assert.equal(shouldTouchSession(new Date(now - 60 * 60 * 1000).toISOString(), now), true);
});