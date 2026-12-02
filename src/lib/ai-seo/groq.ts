// The only file that talks to Groq. The key is a server secret; nothing here is
// imported by browser code.
import type { ChatMessage } from "./prompt";

// Groq changes its model list from time to time. Set GROQ_MODEL to change it without a code edit.
export const DEFAULT_MODEL = "openai/gpt-oss-120b";
const ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const TIMEOUT_MS = 45_000;

export interface GroqConfig {
  apiKey: string;
  model: string;
}

export class GroqError extends Error {
  fatal: boolean;
  constructor(message: string, fatal: boolean) {
    super(message);
    this.name = "GroqError";
    // fatal: the key or the account is wrong. Trying the next item would fail the same way.
    this.fatal = fatal;
  }
}

export function groqConfig(env: Record<string, string | undefined>): GroqConfig | null {
  const apiKey = env.GROQ_API_KEY?.trim();
  return apiKey ? { apiKey, model: env.GROQ_MODEL?.trim() || DEFAULT_MODEL } : null;
}

type FetchLike = (url: string, init: RequestInit) => Promise<Response>;

async function once(config: GroqConfig, messages: ChatMessage[], fetchImpl: FetchLike): Promise<string> {
  const body = {
    model: config.model,
    messages,
    temperature: 0.2,
    max_completion_tokens: 8000,
    response_format: { type: "json_object" },
    // Reasoning models spend tokens thinking; keep that short. Other models reject the option.
    ...(config.model.startsWith("openai/gpt-oss") ? { reasoning_effort: "low" } : {}),
  };
  const response = await fetchImpl(ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status === 401 || response.status === 403) throw new GroqError(`Groq refused the key (${response.status})`, true);
  if (!response.ok) throw new GroqError(`Groq answered ${response.status}`, false);
  const data = (await response.json()) as { choices?: { message?: { content?: string }; finish_reason?: string }[] };
  const choice = data.choices?.[0];
  if (choice?.finish_reason === "length") throw new GroqError("Groq cut the answer short", false);
  const content = choice?.message?.content;
  if (typeof content !== "string" || content.trim() === "") throw new GroqError("Groq sent an empty answer", false);
  return content;
}

/** One call, with a single retry after a rate limit, a server error or a network failure. */
export async function callGroq(
  config: GroqConfig,
  messages: ChatMessage[],
  fetchImpl: FetchLike = fetch,
  waitMs = 2000,
): Promise<string> {
  try {
    return await once(config, messages, fetchImpl);
  } catch (error) {
    if (error instanceof GroqError && (error.fatal || /answered 4(?!29)/.test(error.message))) throw error;
    await new Promise((resolve) => setTimeout(resolve, waitMs));
    return once(config, messages, fetchImpl);
  }
}
