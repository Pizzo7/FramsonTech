import "server-only";
import { randomBytes } from "node:crypto";

/**
 * Simple in-memory rate limiter (sliding window).
 * NOTE: memory is per server instance. Stage 5 moves this to the database so
 * limits hold across all instances. Good enough for development and testing.
 */
const hits = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    const retryAfter = Math.ceil((windowMs - (now - recent[0])) / 1000);
    return { ok: false as const, retryAfter };
  }
  recent.push(now);
  hits.set(key, recent);
  // Occasional cleanup so the map does not grow forever.
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return { ok: true as const };
}

export function clientIp(req: Request) {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

export const SESSION_COOKIE = "fr_sid";

/** Reads the anonymous session id from the cookie, or creates a new one. */
export function sessionId(req: Request) {
  const cookie = req.headers.get("cookie") ?? "";
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE}=([A-Za-z0-9_-]{16,64})`));
  if (m) return { id: m[1], isNew: false };
  return { id: randomBytes(18).toString("base64url"), isNew: true };
}

export function sessionCookieHeader(id: string) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 7}${secure}`;
}

/** Standard JSON error reply. */
export function jsonError(status: number, code: string, message: string, extraHeaders?: Record<string, string>) {
  return Response.json({ error: { code, message } }, { status, headers: extraHeaders });
}
