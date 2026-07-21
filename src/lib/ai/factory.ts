import type { BriefProvider } from "@/types";

import { anthropicProvider } from "./providers/anthropic.provider";
import { geminiProvider } from "./providers/gemini.provider";
import { mockProvider } from "./providers/mock.provider";
import { openaiProvider } from "./providers/openai.provider";

const PROVIDERS: Record<string, BriefProvider> = {
  mock: mockProvider,
  openai: openaiProvider,
  anthropic: anthropicProvider,
  gemini: geminiProvider,
};

/**
 * Selected by AI_PROVIDER. Anything unset or unrecognised falls to the mock, so
 * the app always runs on a fresh clone with no keys.
 */
export function createBriefProvider(
  name = process.env.AI_PROVIDER,
): BriefProvider {
  return PROVIDERS[name ?? ""] ?? mockProvider;
}
