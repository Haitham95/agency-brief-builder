import { describe, expect, it } from "vitest";

import { BEYOND_X_SERVICES, BeyondXService, BudgetRange } from "@/lib/constants";
import { briefResultSchema, type BriefFormInput } from "@/lib/schemas";
import { isoDateInDays } from "@/lib/utils";
import { mockProvider } from "@/lib/ai/providers/mock.provider";

const input: BriefFormInput = {
  companyName: "Acme Foods",
  sector: "FMCG",
  objective: "Launch a new snack line across the GCC within two quarters.",
  audience: "Urban millennials aged 25-35 in Egypt and the UAE",
  neededServices: [BeyondXService.BrandingIdentity],
  budgetRange: BudgetRange.From15kTo30k,
  desiredDeadline: isoDateInDays(60),
};

describe("mockProvider", () => {
  it("is deterministic: the same submission always yields the same brief", async () => {
    const [first, second] = await Promise.all([
      mockProvider.generate(input),
      mockProvider.generate(input),
    ]);

    expect(first).toEqual(second);
  });

  it("produces a different brief for a different submission", async () => {
    const other = await mockProvider.generate({ ...input, sector: "Fintech" });

    expect(other).not.toEqual(await mockProvider.generate(input));
  });

  it("satisfies the result contract", async () => {
    const result = await mockProvider.generate(input);

    expect(briefResultSchema.safeParse(result).success).toBe(true);
  });

  it("asks between 4 and 6 unique discovery questions for any service mix", async () => {
    const mixes = [
      [BeyondXService.BrandingIdentity],
      [BeyondXService.DigitalMarketing, BeyondXService.UiUxDesign],
      [...BEYOND_X_SERVICES],
    ];

    for (const neededServices of mixes) {
      const { discoveryQuestions } = await mockProvider.generate({
        ...input,
        neededServices,
      });

      expect(discoveryQuestions.length).toBeGreaterThanOrEqual(4);
      expect(discoveryQuestions.length).toBeLessThanOrEqual(6);
      expect(new Set(discoveryQuestions).size).toBe(discoveryQuestions.length);
    }
  });

  it("stays inside the schema bounds when every field is at its maximum length", async () => {
    const result = await mockProvider.generate({
      ...input,
      companyName: "C".repeat(50),
      sector: "S".repeat(50),
      objective: "O".repeat(1000),
      audience: "A".repeat(500),
      neededServices: [...BEYOND_X_SERVICES],
    });

    expect(briefResultSchema.safeParse(result).success).toBe(true);
  });
});
