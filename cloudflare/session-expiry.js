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