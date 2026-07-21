import type { BriefFormInput, BriefResult } from "@/lib/schemas";

import { createBriefProvider } from "./factory";
import { mockProvider } from "./providers/mock.provider";

export { createBriefProvider };

/**
 * The one call the rest of the app makes. A configured model that errors, times
 * out, or answers off-contract falls back to the deterministic mock: a client
 * always gets a brief, and the row records which provider actually wrote it.
 */
export async function generateBrief(
  input: BriefFormInput,
): Promise<{ result: BriefResult; provider: string }> {
  const provider = createBriefProvider();

  try {
    return { result: await provider.generate(input), provider: provider.name };
  } catch (error) {
    if (provider.name === mockProvider.name) throw error;

    console.error(`[ai] ${provider.name} failed, falling back to mock`, error);

    return {
      result: await mockProvider.generate(input),
      provider: `${provider.name}-fallback-mock`,
    };
  }
}
