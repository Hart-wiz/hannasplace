interface RateLimitEntry {
  timestamps: number[];
}

const store = new Map<string, RateLimitEntry>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetMs: number;
}

/**
 * Sliding-window in-memory rate limiter for auth, checkout, wholesale, and contact routes.
 */
export function checkRateLimit(
  key: string,
  limit = 20,
  windowMs = 60_000
): RateLimitResult {
  const now = Date.now();
  const entry = store.get(key) ?? { timestamps: [] };
  const valid = entry.timestamps.filter((ts) => now - ts < windowMs);

  if (valid.length >= limit) {
    const oldest = valid[0] ?? now;
    return {
      allowed: false,
      remaining: 0,
      resetMs: Math.max(0, windowMs - (now - oldest)),
    };
  }

  valid.push(now);
  store.set(key, { timestamps: valid });

  // Prevent unbounded memory growth
  if (store.size > 5000) {
    const firstKey = store.keys().next().value;
    if (firstKey) store.delete(firstKey);
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - valid.length),
    resetMs: windowMs,
  };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") || "unknown";
}
