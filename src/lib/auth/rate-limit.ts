// shortcut: in-memory, per server instance. Fine for one Node server; on serverless or several
// instances each has its own counter, so move to a shared store (e.g. Upstash Redis) when you scale out.
const hits = new Map<string, { count: number; resetAt: number }>();

/** Returns true if this key is still under `limit` requests per `windowMs`. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (hits.size > 10_000) {
    for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
  }
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  entry.count++;
  return entry.count <= limit;
}

/** Login-style limits that only count failures: check with isLimited, count with recordFailure. */
export function isLimited(key: string, limit: number): boolean {
  const entry = hits.get(key);
  return !!entry && entry.resetAt > Date.now() && entry.count >= limit;
}

export function recordFailure(key: string, windowMs: number): void {
  rateLimit(key, Infinity, windowMs);
}

/** Client IP from proxy headers (Vercel/Nginx set x-forwarded-for). */
export function clientIp(headers: Headers | Record<string, unknown> | undefined): string {
  const get = (name: string) =>
    headers instanceof Headers ? headers.get(name) : (headers?.[name] as string | undefined);
  return get("x-forwarded-for")?.split(",")[0].trim() || get("x-real-ip") || "unknown";
}
