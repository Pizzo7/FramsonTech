import "server-only";
import { createHmac } from "node:crypto";
import { rateLimit } from "@/lib/rate-limit";

/**
 * Contact form limits that hold across every server instance on Vercel.
 *
 * Store: Upstash Redis over its REST API (free tier, no extra package).
 * Uses the UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN pair if both are
 * set, otherwise the KV_REST_API_URL / KV_REST_API_TOKEN pair that Vercel's
 * Upstash integration adds. The two pairs are never mixed. KV_REST_API_READ_ONLY_TOKEN
 * is deliberately ignored: the limits have to write.
 * With neither pair (local development) the in-memory limiter is used instead,
 * and on Vercel the automatic reply stays off (see autoReplyEnabled).
 *
 * Keys hold a keyed hash of the IP or email address, never the address itself,
 * and expire on their own.
 */
function store() {
  const pairs = [
    [process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN],
    [process.env.KV_REST_API_URL, process.env.KV_REST_API_TOKEN],
  ];
  const pair = pairs.find(([url, token]) => url?.trim() && token?.trim());
  return pair ? { url: pair[0]!.trim().replace(/\/+$/, ""), token: pair[1]!.trim() } : null;
}

/**
 * The automatic reply runs only when CONTACT_AUTOREPLY=true AND its limits can
 * be enforced: on Vercel that needs the shared store; locally one process is
 * enough. Anything else leaves it off.
 */
export function autoReplyEnabled() {
  if (process.env.CONTACT_AUTOREPLY !== "true") return false;
  return store() !== null || !process.env.VERCEL;
}

const hash = (value: string) =>
  createHmac("sha256", store()?.token ?? "local").update(value).digest("base64url").slice(0, 32);

/** Short, fixed error names only: nothing personal and no secrets in logs. */
const logStoreError = (err: unknown) => console.error("contact limit store failed:", err instanceof Error ? err.name : "unknown");

async function redis(commands: (string | number)[][]) {
  const s = store()!;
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

/** At most `max` submissions per IP address in each `windowSec` window. */
export async function limitSubmissions(ip: string, max: number, windowSec: number) {
  const key = `contact:ip:${hash(ip)}`;
  if (store()) {
    try {
      // Create the counter with its expiry if new, then count this request.
      const [, count, ttl] = await redis([["SET", key, 0, "EX", windowSec, "NX"], ["INCR", key], ["TTL", key]]);
      return Number(count) > max ? { ok: false as const, retryAfter: Math.max(1, Number(ttl)) } : { ok: true as const };
    } catch (err) {
      logStoreError(err); // fall back to this instance's memory rather than block real enquiries
    }
  }
  return rateLimit(key, max, windowSec * 1000);
}

/**
 * True the first time an email address asks for an automatic reply in each
 * `windowSec` window. False after that, and false if the store cannot be reached.
 */
export async function claimAutoReply(email: string, windowSec: number) {
  const key = `contact:reply:${hash(email.trim().toLowerCase())}`;
  if (store()) {
    try {
      const [result] = await redis([["SET", key, 1, "EX", windowSec, "NX"]]);
      return result === "OK";
    } catch (err) {
      logStoreError(err);
      return false;
    }
  }
  return rateLimit(key, 1, windowSec * 1000).ok;
}
