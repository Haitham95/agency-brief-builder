import { briefResultSchema, type BriefResult } from "@/lib/schemas";

export type ProviderConfig = {
  apiKey: string;
  model: string;
  baseUrl: string;
  timeoutMs: number;
};

/**
 * Reads `<PREFIX>_API_KEY`, `<PREFIX>_MODEL` and an optional `<PREFIX>_BASE_URL`.
 * Overriding the base URL is what lets the OpenAI provider talk to Groq,
 * OpenRouter, Together or a local Ollama without any new code.
 */
export function readProviderConfig(
  prefix: string,
  defaultBaseUrl: string,
): ProviderConfig | null {
  const apiKey = process.env[`${prefix}_API_KEY`];
  const model = process.env[`${prefix}_MODEL`];

  if (!apiKey || !model) return null;

  return {
    apiKey,
    model,
    baseUrl: (process.env[`${prefix}_BASE_URL`] || defaultBaseUrl).replace(/\/$/, ""),
    timeoutMs: Number(process.env.LLM_TIMEOUT_MS) || 15_000,
  };
}

// Rate limits and gateway hiccups are worth one more go; a 400 or a 401 is not.
const RETRYABLE_STATUS = new Set([408, 429, 500, 502, 503, 504]);
const RETRY_BACKOFF_MS = 300;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * `timeoutMs` is a budget for the whole call, not per attempt, so a retry can
 * never double the time a client waits before the mock fallback kicks in.
 */
export async function postJson(
  url: string,
  headers: Record<string, string>,
  body: unknown,
  timeoutMs: number,
  attempts = 2,
): Promise<unknown> {
  const deadline = Date.now() + timeoutMs;
  const payload = JSON.stringify(body);
  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;

    let retryable: boolean;

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json", ...headers },
        body: payload,
        signal: AbortSignal.timeout(remaining),
      });

      if (response.ok) return await response.json();

      // The body may echo the prompt or key material, so it stays out of the error.
      lastError = new Error(`Model request failed with status ${response.status}`);
      retryable = RETRYABLE_STATUS.has(response.status);
    } catch (error) {
      lastError = error;
      // A call that spent its whole budget will not do better on a second run.
      retryable = !(error instanceof Error && error.name === "TimeoutError");
    }

    if (!retryable || attempt === attempts) break;

    await wait(Math.min(RETRY_BACKOFF_MS, Math.max(0, deadline - Date.now())));
  }

  throw lastError ?? new Error("Model request failed");
}

/**
 * Zod is the gate between a model and our database. Models also still wrap JSON
 * in code fences despite being told not to, so those are stripped first.
 */
export function parseBriefResult(text: string): BriefResult {
  const unfenced = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  return briefResultSchema.parse(JSON.parse(unfenced));
}
