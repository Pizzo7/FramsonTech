import "server-only";
import * as z from "zod";

/**
 * The one way the site calls an AI model. Server only: the key, the models and
 * every instruction stay on the server. The models get text in and text out
 * only: no tools, no database, no secrets, no way to send email or take actions.
 *
 * Provider: Anthropic (Messages API, plain fetch). Everything provider-specific
 * lives in the `anthropic` object below, so another provider could be added
 * later behind the same `generateText` / `generateObject` functions.
 *
 * Environment (server only, never NEXT_PUBLIC, never logged):
 *   ANTHROPIC_API_KEY  required for AI; without it the site uses its basic mode
 *   AI_MODEL           CV refine and CV edits      default claude-sonnet-5-5
 *   AI_CHAT_MODEL      site chat answers (cheap)   default claude-haiku-5-5
 *   AI_GATE_MODEL      site chat on-topic check    default claude-haiku-5-5
 *
 * Failures (network error, timeout, 429, 5xx) are retried once, then thrown.
 * Callers turn a throw into a friendly message; technical errors are never shown.
 */
export const MODELS = {
  cv: process.env.AI_MODEL || "claude-sonnet-5-5",
  chat: process.env.AI_CHAT_MODEL || "claude-haiku-5-5",
  gate: process.env.AI_GATE_MODEL || "claude-haiku-5-5",
};

export const aiConfigured = () => Boolean(process.env.ANTHROPIC_API_KEY);

/** The model declined the request. Not retried. */
export class AiRefusedError extends Error {
  constructor() {
    super("The AI declined this request");
    this.name = "AiRefusedError";
  }
}

/** A failed call. `retry` says whether trying again could help. The message never holds content or keys. */
class AiCallError extends Error {
  constructor(
    name: string,
    readonly retry: boolean,
  ) {
    super(name);
    this.name = name;
  }
}

export type ChatTurn = { role: "user" | "assistant"; content: string };

type AiRequest = {
  model: string;
  system: string;
  messages: ChatTurn[];
  maxTokens: number;
  /** A JSON schema the answer must follow (structured output). */
  jsonSchema?: Record<string, unknown>;
  /** Let the model think before answering (slower, better for careful rewriting). */
  think?: boolean;
  timeoutMs: number;
};

/* ------------------------------------------------------------------ */
/* Anthropic                                                            */
/* ------------------------------------------------------------------ */

const anthropic = {
  async send(r: AiRequest): Promise<string> {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) throw new AiCallError("NoApiKey", false);
    const base = (process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com").replace(/\/+$/, "");

    let res: Response;
    try {
      res = await fetch(`${base}/v1/messages`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2026-10-21" },
        body: JSON.stringify({
          model: r.model,
          max_tokens: r.maxTokens,
          system: r.system,
          messages: r.messages,
          ...(r.think ? { thinking: { type: "adaptive" } } : {}),
          ...(r.jsonSchema ? { output_config: { format: { type: "json_schema", schema: r.jsonSchema } } } : {}),
        }),
        signal: AbortSignal.timeout(r.timeoutMs),
        cache: "no-store",
      });
    } catch (err) {
      const timeout = err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
      throw new AiCallError(timeout ? "Timeout" : "NetworkError", true);
    }

    if (!res.ok) {
      // Only the status code is kept: the body may echo parts of the request.
      throw new AiCallError(`Http${res.status}`, res.status === 429 || res.status === 408 || res.status >= 500);
    }
    const msg = (await res.json().catch(() => null)) as { stop_reason?: string; content?: { type: string; text?: string }[] } | null;
    if (!msg || !Array.isArray(msg.content)) throw new AiCallError("BadResponse", true);
    if (msg.stop_reason === "refusal") throw new AiRefusedError();
    return msg.content
      .filter((b) => b.type === "text" && typeof b.text === "string")
      .map((b) => b.text)
      .join("")
      .trim();
  },
};

const provider = anthropic;

/** One try, then one retry if the failure could be temporary. */
async function call(r: AiRequest): Promise<string> {
  try {
    return await provider.send(r);
  } catch (err) {
    if (!(err instanceof AiCallError) || !err.retry) throw err;
    console.error("ai call failed, retrying once:", err.name);
    await new Promise((ok) => setTimeout(ok, 800));
    return provider.send(r);
  }
}

/* ------------------------------------------------------------------ */
/* Public functions                                                     */
/* ------------------------------------------------------------------ */

/** Plain-text answer. */
export async function generateText(opts: { model: string; system: string; messages: ChatTurn[]; maxTokens: number; timeoutMs?: number }) {
  return call({ ...opts, timeoutMs: opts.timeoutMs ?? 20_000 });
}

/** JSON schema for structured output: every object closed, no "$schema" key. */
function toStrictSchema(schema: z.ZodType) {
  const close = (node: unknown): unknown => {
    if (Array.isArray(node)) return node.map(close);
    if (!node || typeof node !== "object") return node;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(node)) if (k !== "$schema") out[k] = close(v);
    if (out.type === "object") out.additionalProperties = false;
    return out;
  };
  return close(z.toJSONSchema(schema)) as Record<string, unknown>;
}

/** Structured answer, checked again against the zod schema. */
export async function generateObject<S extends z.ZodType>(opts: {
  model: string;
  system: string;
  messages: ChatTurn[];
  maxTokens: number;
  schema: S;
  timeoutMs?: number;
}): Promise<z.infer<S>> {
  const text = await call({
    model: opts.model,
    system: opts.system,
    messages: opts.messages,
    maxTokens: opts.maxTokens,
    jsonSchema: toStrictSchema(opts.schema),
    think: true,
    timeoutMs: opts.timeoutMs ?? 60_000,
  });
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new AiCallError("NoUsableAnswer", false);
  }
  const parsed = opts.schema.safeParse(data);
  if (!parsed.success) throw new AiCallError("NoUsableAnswer", false);
  return parsed.data;
}
