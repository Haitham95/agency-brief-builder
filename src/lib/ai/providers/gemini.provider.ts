import type { BriefFormInput, BriefResult } from "@/lib/schemas";
import type { BriefProvider } from "@/types";

import { buildUserPrompt, SYSTEM_PROMPT } from "../prompt";
import { sanitizeBriefInput } from "../sanitize";
import { parseBriefResult, postJson, readProviderConfig } from "./shared";

type GenerateContentResponse = {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
};

async function generate(input: BriefFormInput): Promise<BriefResult> {
  const config = readProviderConfig(
    "GEMINI",
    "https://generativelanguage.googleapis.com/v1beta",
  );

  if (!config) throw new Error("GEMINI_API_KEY and GEMINI_MODEL are required");

  // The model goes in the path. The key goes in a header, not the documented
  // `?key=` query parameter, so it cannot leak into access logs, proxy logs or
  // the URL embedded in a fetch error.
  const payload = (await postJson(
    `${config.baseUrl}/models/${config.model}:generateContent`,
    { "x-goog-api-key": config.apiKey },
    {
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [
        {
          role: "user",
          parts: [{ text: buildUserPrompt(sanitizeBriefInput(input)) }],
        },
      ],
      generationConfig: { temperature: 0.4, responseMimeType: "application/json" },
    },
    config.timeoutMs,
  )) as GenerateContentResponse;

  const text = payload.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) throw new Error("Gemini returned no content");

  return parseBriefResult(text);
}

export const geminiProvider: BriefProvider = { name: "gemini", generate };
