import type { BriefFormInput, BriefResult } from "@/lib/schemas";
import type { BriefProvider } from "@/types";

import { buildUserPrompt, SYSTEM_PROMPT } from "../prompt";
import { sanitizeBriefInput } from "../sanitize";
import { parseBriefResult, postJson, readProviderConfig } from "./shared";

type ChatCompletion = { choices?: { message?: { content?: string } }[] };

/** Also covers Groq, OpenRouter, Together and Ollama via OPENAI_BASE_URL. */
async function generate(input: BriefFormInput): Promise<BriefResult> {
  const config = readProviderConfig("OPENAI", "https://api.openai.com/v1");

  if (!config) throw new Error("OPENAI_API_KEY and OPENAI_MODEL are required");

  const payload = (await postJson(
    `${config.baseUrl}/chat/completions`,
    { authorization: `Bearer ${config.apiKey}` },
    {
      model: config.model,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(sanitizeBriefInput(input)) },
      ],
    },
    config.timeoutMs,
  )) as ChatCompletion;

  const text = payload.choices?.[0]?.message?.content;

  if (!text) throw new Error("OpenAI returned no content");

  return parseBriefResult(text);
}

export const openaiProvider: BriefProvider = { name: "openai", generate };
