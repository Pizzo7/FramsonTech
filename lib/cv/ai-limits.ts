import "server-only";
import { randomBytes } from "node:crypto";
import { AI_LIMITS } from "@/config/ai-limits";
import { bump, create, hashKey, peek } from "@/lib/limit-store";
import { clientIp } from "@/lib/rate-limit";

/**
 * CV builder AI limits, enforced on the server only (counters sent by the
 * browser are never trusted):
 *  - a CV session: a random id made here when a CV is added (refine), kept in an
 *    httpOnly cookie. Its counter (edits used) lives in the shared store for 24 hours;
 *    an id the server did not create has no counter, so it cannot be used or reset.
 *  - AI calls per IP address per hour (refine + edits). Only a hash of the IP is stored.
 * Nothing about the CV or the messages is stored.
 */

const COOKIE = "fr_cv";
const SESSION_TTL = AI_LIMITS.cv.sessionHours * 3600;
const editsKey = (id: string) => `cv:edits:${id}`;

/** Start a new CV session (a new CV gets a fresh set of edits). Returns the Set-Cookie header. */
export async function startCvSession() {
  const id = randomBytes(24).toString("base64url");
  await create(editsKey(id), SESSION_TTL);
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return { id, cookie: `${COOKIE}=${id}; Path=/api/cv; HttpOnly; SameSite=Strict; Max-Age=${SESSION_TTL}${secure}` };
}

/** The CV session id from the cookie, or null. */
export function cvSessionId(req: Request) {
  const m = (req.headers.get("cookie") ?? "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([A-Za-z0-9_-]{32})(?:;|$)`));
  return m ? m[1] : null;
}

/** Edits left in this session, or null when there is no live session the server created. */
export async function editsLeft(id: string | null) {
  if (!id) return null;
  const used = await peek(editsKey(id));
  return used === null ? null : Math.max(0, AI_LIMITS.cv.editsPerSession - used);
}

/**
 * Reserve one edit before the AI call. Returns false (and takes nothing) when none are left.
 * Call `refundEdit` if the AI call fails, so a failed call does not use the person's edit.
 */
export async function reserveEdit(id: string) {
  const { count } = await bump(editsKey(id), SESSION_TTL, 1);
  if (count > AI_LIMITS.cv.editsPerSession) {
    await bump(editsKey(id), SESSION_TTL, -1);
    return false;
  }
  return true;
}
export const refundEdit = (id: string) => bump(editsKey(id), SESSION_TTL, -1);

/** Count one AI call for this IP address. False when the hourly cap is used up. */
export async function takeAiCall(req: Request) {
  const { count, ttl } = await bump(`cv:ai-ip:${hashKey(clientIp(req))}`, 3600, 1);
  return { ok: count <= AI_LIMITS.cv.aiCallsPerIpPerHour, retryAfter: ttl };
}

export const TOO_MANY_MESSAGE = "Too many requests. Please try again in a little while.";
