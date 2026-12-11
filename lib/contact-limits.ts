import "server-only";
import { hashKey as hash, logStoreError, redis, sharedStore as store } from "@/lib/limit-store";
import { rateLimit } from "@/lib/rate-limit";

/**
 * Contact form limits that hold across every server instance on Vercel.
 * The store (Upstash, or memory when none is set) is shared: see lib/limit-store.ts.
 * On Vercel without a shared store the automatic reply stays off (see autoReplyEnabled).
 *
 * Keys hold a keyed hash of the IP or email address, never the address itself,
 * and expire on their own.
 */

/**
 * The automatic reply runs only when CONTACT_AUTOREPLY=true AND its limits can
 * be enforced: on Vercel that needs the shared store; locally one process is
 * enough. Anything else leaves it off.
 */
export function autoReplyEnabled() {
  if (process.env.CONTACT_AUTOREPLY !== "true") return false;
  return store() !== null || !process.env.VERCEL;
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
