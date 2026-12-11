import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type * as z from "zod";

/**
 * The one way the site calls an AI model. Server only: the key, the models and
 * every instruction stay on the server.
 *
 * Each call tries the primary model, then the fallback model if the first one
 * fails (not when it declines). The models get text in and text out only: no
 * tools, no database, no secrets, no way to send email or take actions.
 *
 * Models (environment variables, with defaults):
 *   AI_CV_MODEL       CV refine and CV edits        claude-opus-5-5
 *   AI_CHAT_MODEL     site chat answers (fast)      claude-haiku-5-5
 *   AI_GATE_MODEL     site chat on-topic check      claude-haiku-5-5
 *   AI_FALLBACK_MODEL used when the primary fails   claude-sonnet-5-5
 */
export const MODELS = {
  cv: process.env.AI_CV_MODEL || "claude-opus-5-5",
  chat: process.env.AI_CHAT_MODEL || "claude-haiku-5-5",
  gate: process.env.AI_GATE_MODEL || "claude-haiku-5-5",
  fallback: process.env.AI_FALLBACK_MODEL || "claude-sonnet-5-5",
};

export const aiConfigured = () => Boolean(process.env.ANTHROPIC_API_KEY);

/** The model declined the request. */
export class AiRefusedError extends Error {
  constructor() {
    super("The AI declined this request");
    this.name = "AiRefusedError";
  }
}

export type ChatTurn = { role: "user" | "assistant"; content: string };

let client: Anthropic | null = null;
const getClient = () => (client ??= new Anthropic()); // reads ANTHROPIC_API_KEY from the environment

/** Run `call` with the primary model, then the fallback model if it fails. A refusal is not retried. */
async function withFallback<T>(primary: string, call: (model: string) => Promise<T>): Promise<T> {
  try {
    return await call(primary);
  } catch (err) {
    if (err instanceof AiRefusedError || primary === MODELS.fallback) throw err;
    console.error("ai primary model failed:", err instanceof Error ? err.name : "unknown");
    return call(MODELS.fallback);
  }
}

/** Plain-text answer. */
export async function generateText(opts: { model: string; system: string; messages: ChatTurn[]; maxTokens: number }) {
  return withFallback(opts.model, async (model) => {
    const msg = await getClient().messages.create({
      model,
      max_tokens: opts.maxTokens,
      system: opts.system,
      messages: opts.messages,
    });
    if (msg.stop_reason === "refusal") throw new AiRefusedError();
    return msg.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();
  });
}

/** Structured answer checked against a zod schema. */
export async function generateObject<S extends z.ZodType>(opts: { model: string; system: string; messages: ChatTurn[]; maxTokens: number; schema: S }) {
  return withFallback(opts.model, async (model) => {
    const msg = await getClient().beta.messages.parse({
      model,
      max_tokens: opts.maxTokens,
      thinking: { type: "adaptive" },
      system: opts.system,
      messages: opts.messages,
      output_format: betaZodOutputFormat(opts.schema),
    });
    if (msg.stop_reason === "refusal") throw new AiRefusedError();
    if (!msg.parsed_output) throw Object.assign(new Error(), { name: "NoUsableAnswer" });
    return msg.parsed_output as z.infer<S>;
  });
}
