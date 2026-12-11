import "server-only";
import { createHmac } from "node:crypto";

/**
 * Shared store for limits and counters (contact form, CV builder, site chat).
 *
 * Upstash Redis over its REST API (free tier, no extra package). Uses the
 * UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN pair if both are set,
 * otherwise the KV_REST_API_URL / KV_REST_API_TOKEN pair that Vercel's Upstash
 * integration adds. The two pairs are never mixed. KV_REST_API_READ_ONLY_TOKEN
 * is deliberately ignored: the counters have to write.
 * With neither pair (local development) counters live in this server's memory.
 *
 * Keys hold keyed hashes or random ids, never an IP address, email address,
 * CV text or message, and every key expires on its own.
 */
export function sharedStore() {
  const pairs = [
    [process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN],
    [process.env.KV_REST_API_URL, process.env.KV_REST_API_TOKEN],
  ];
  const pair = pairs.find(([url, token]) => url?.trim() && token?.trim());
  return pair ? { url: pair[0]!.trim().replace(/\/+$/, ""), token: pair[1]!.trim() } : null;
}

/** Keyed hash of a value (e.g. an IP address), so the raw value is never stored. */
export const hashKey = (value: string) =>
  createHmac("sha256", sharedStore()?.token ?? "local").update(value).digest("base64url").slice(0, 32);

/** Short, fixed error names only: nothing personal and no secrets in logs. */
export const logStoreError = (err: unknown) => console.error("limit store failed:", err instanceof Error ? err.name : "unknown");

export async function redis(commands: (string | number)[][]) {
  const s = sharedStore()!;
  const res = await fetch(`${s.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${s.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  });
  if (!res.ok) throw Object.assign(new Error(), { name: `http_${res.status}` });
  const data = (await res.json()) as { result?: unknown; error?: string }[];
  if (!Array.isArray(data) || data.some((d) => d.error)) throw Object.assign(new Error(), { name: "command_error" });
  return data.map((d) => d.result);
}

/* Memory fallback: one server process only (fine for local development). */
const memory = new Map<string, { n: number; exp: number }>();
function memoryGet(key: string) {
  const e = memory.get(key);
  if (e && e.exp <= Date.now()) {
    memory.delete(key);
    return undefined;
  }
  return e;
}

/**
 * Add `by` (may be negative) to a counter that expires `ttlSec` after it was
 * created. Returns the new count and the seconds left.
 */
export async function bump(key: string, ttlSec: number, by = 1): Promise<{ count: number; ttl: number }> {
  if (sharedStore()) {
    try {
      const [, count, ttl] = await redis([["SET", key, 0, "EX", ttlSec, "NX"], ["INCRBY", key, by], ["TTL", key]]);
      return { count: Number(count), ttl: Math.max(1, Number(ttl)) };
    } catch (err) {
      logStoreError(err);
    }
  }
  const now = Date.now();
  const e = memoryGet(key) ?? { n: 0, exp: now + ttlSec * 1000 };
  e.n += by;
  memory.set(key, e);
  if (memory.size > 5000) for (const [k, v] of memory) if (v.exp <= now) memory.delete(k);
  return { count: e.n, ttl: Math.max(1, Math.ceil((e.exp - now) / 1000)) };
}

/** The current count, or null if the key does not exist (or has expired). */
export async function peek(key: string): Promise<number | null> {
  if (sharedStore()) {
    try {
      const [v] = await redis([["GET", key]]);
      return v === null || v === undefined ? null : Number(v);
    } catch (err) {
      logStoreError(err);
    }
  }
  return memoryGet(key)?.n ?? null;
}

/** Create a counter at 0 that expires after `ttlSec`. */
export async function create(key: string, ttlSec: number) {
  if (sharedStore()) {
    try {
      await redis([["SET", key, 0, "EX", ttlSec]]);
      return;
    } catch (err) {
      logStoreError(err);
    }
  }
  memory.set(key, { n: 0, exp: Date.now() + ttlSec * 1000 });
}
