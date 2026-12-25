// Pure helper for the sliding session expiry used by both account-auth and
// web-api workers. Returns the original TTL, remaining TTL, whether the
// session should slide, and the next expiry timestamp (seconds since epoch).
export function computeSessionExpiry(createdSeconds, expiresSeconds, currentSeconds) {
  const expires = Number(expiresSeconds);
  const now = Number(currentSeconds);
  const created = Number.isFinite(createdSeconds)
    ? Number(createdSeconds)
    : expires - 86400;
  const originalTtl = Math.max(300, expires - created);
  const remaining = expires - now;
  const shouldSlide = remaining < Math.floor(originalTtl / 2);
  const nextExpires = shouldSlide ? now + originalTtl : expires;
  return { originalTtl, remaining, shouldSlide, nextExpires };
}

// Throttle last_seen_at writes so a session row is touched at most once per
// interval (10 minutes) instead of on every authenticated request. Accepts the
// stored value as an ISO string or as epoch seconds/milliseconds.
export const SESSION_TOUCH_INTERVAL_MS = 10 * 60 * 1000;
export function shouldTouchSession(lastSeenAt, currentMs = Date.now(), intervalMs = SESSION_TOUCH_INTERVAL_MS) {
  if (lastSeenAt == null || lastSeenAt === "") return true;
  let seenMs;
  if (typeof lastSeenAt === "number" || /^\d+$/.test(String(lastSeenAt))) {
    const value = Number(lastSeenAt);
    seenMs = value < 1e12 ? value * 1000 : value;
  } else {
    seenMs = Date.parse(String(lastSeenAt));
  }
  return !Number.isFinite(seenMs) || Number(currentMs) - seenMs >= intervalMs;
}