/**
 * Sliding window, held in process. Enough to stop one visitor hammering a paid
 * model from a public form. It is per-instance and resets on deploy, so a
 * multi-instance production setup needs a shared store (Redis, Upstash) behind
 * this same function.
 */
const buckets = ((
  globalThis as { __rateLimitBuckets?: Map<string, number[]> }
).__rateLimitBuckets ??= new Map<string, number[]>());

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const recent = (buckets.get(key) ?? []).filter(
    (stamp) => now - stamp < windowMs,
  );

  if (recent.length >= limit) {
    buckets.set(key, recent);
    return false;
  }

  recent.push(now);
  buckets.set(key, recent);

  if (buckets.size > 500) sweep(now, windowMs);

  return true;
}

/** Keys are unbounded otherwise: one per address, forever. */
function sweep(now: number, windowMs: number): void {
  for (const [key, stamps] of buckets) {
    if (stamps.every((stamp) => now - stamp >= windowMs)) buckets.delete(key);
  }
}
