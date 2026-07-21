import type { BriefFormInput, BriefResult } from "@/lib/schemas";
import type { BriefProvider } from "@/types";

import { buildUserPrompt, SYSTEM_PROMPT } from "../prompt";
import { sanitizeBriefInput } from "../sanitize";
import { parseBriefResult, postJson, readProviderConfig } from "./shared";

type MessagesResponse = { content?: { type?: string; text?: string }[] };

async function generate(input: BriefFormInput): Promise<BriefResult> {
  const config = readProviderConfig("ANTHROPIC", "https://api.anthropic.com/v1");

  if (!config) throw new Error("ANTHROPIC_API_KEY and ANTHROPIC_MODEL are required");

  const payload = (await postJson(
    `${config.baseUrl}/messages`,
    { "x-api-key": config.apiKey, "anthropic-version": "2023-06-01" },
    {
      model: config.model,
      max_tokens: 1024,
      temperature: 0.4,
      system: SYSTEM_PROMPT,
      messages: [
        { role: "user", content: buildUserPrompt(sanitizeBriefInput(input)) },
      ],
    },
    config.timeoutMs,
  )) as MessagesResponse;

  const text = payload.content?.find((block) => block.type === "text")?.text;

  if (!text) throw new Error("Anthropic returned no content");

  return parseBriefResult(text);
}

export const anthropicProvider: BriefProvider = { name: "anthropic", generate };
