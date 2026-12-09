import "server-only";
import { clientIp, jsonError, rateLimit, sessionCookieHeader, sessionId } from "@/lib/rate-limit";

/**
 * Shared checks for the CV builder API routes:
 * same-site requests only, and rate limits per IP address AND per browser session.
 * Returns either an error Response or the session info (and a Set-Cookie header if new).
 */
export function guard(req: Request, name: string, perIp: number, perSession: number, windowMs = 10 * 60_000) {
  // Only accept requests from our own pages (blocks other websites posting here).
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) {
    return { error: jsonError(403, "bad_origin", "This request is not allowed.") };
  }
  const ip = clientIp(req);
  const session = sessionId(req);
  const a = rateLimit(`${name}:ip:${ip}`, perIp, windowMs);
  const b = rateLimit(`${name}:sid:${session.id}`, perSession, windowMs);
  const blocked = !a.ok ? a : !b.ok ? b : null;
  if (blocked) {
    return {
      error: jsonError(429, "rate_limited", `Too many tries. Please wait ${Math.ceil(blocked.retryAfter / 60)} minute(s) and try again.`, {
        "Retry-After": String(blocked.retryAfter),
      }),
    };
  }
  const headers: Record<string, string> = { "Cache-Control": "no-store" };
  if (session.isNew) headers["Set-Cookie"] = sessionCookieHeader(session.id);
  return { headers };
}
