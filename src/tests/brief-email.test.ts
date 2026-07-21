import { afterEach, describe, expect, it, vi } from "vitest";

import { buildBriefEmail, createMailer } from "@/lib/mail";
import { BeyondXService, BudgetRange } from "@/lib/constants";
import { sendBriefEmailSchema } from "@/lib/schemas";
import type { StoredBrief } from "@/types";

const brief: StoredBrief = {
  id: "3f2504e0-4f89-41d3-9a0c-0305e82c3301",
  createdAt: "2026-07-21T10:00:00.000Z",
  provider: "mock",
  input: {
    companyName: "Acme Foods",
    sector: "FMCG",
    objective: "Launch a new snack line across the GCC.",
    audience: "Urban millennials aged 25-35",
    neededServices: [
      BeyondXService.BrandingIdentity,
      BeyondXService.DigitalMarketing,
    ],
    budgetRange: BudgetRange.From15kTo30k,
    desiredDeadline: "2026-08-01",
  },
  result: {
    summary: {
      executiveSummary: "Acme Foods wants a GCC snack launch within two quarters.",
      keyChallenge: "A crowded shelf with little differentiation.",
      proposedApproach: "Position first, then build identity and campaign.",
      estimatedScope: "Two tracks inside the stated budget band.",
    },
    discoveryQuestions: [
      "Which markets matter most in the first wave?",
      "Who signs off on the final creative direction?",
      "What does success look like in twelve weeks?",
      "Which competitors do you measure yourself against?",
    ],
  },
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("buildBriefEmail", () => {
  it("carries the brief, the questions and the original answers", () => {
    const message = buildBriefEmail(brief, "client@example.com");

    expect(message.to).toBe("client@example.com");
    expect(message.subject).toBe("Your Beyond X brief — Acme Foods");
    expect(message.body).toContain(brief.result.summary.executiveSummary);
    expect(message.body).toContain(brief.result.summary.keyChallenge);
    expect(message.body).toContain("1. Which markets matter most in the first wave?");
    expect(message.body).toContain("4. Which competitors do you measure yourself against?");
    expect(message.body).toContain("Branding & Identity and Digital Marketing");
  });

  it("formats the deadline for a human, not as an ISO string", () => {
    const message = buildBriefEmail(brief, "client@example.com");

    expect(message.body).toContain("1 August 2026");
    expect(message.body).not.toContain("2026-08-01");
  });

  it("takes the sender from the environment", () => {
    vi.stubEnv("MAIL_FROM", "Studio <hello@studio.test>");

    expect(buildBriefEmail(brief, "a@b.com").from).toBe(
      "Studio <hello@studio.test>",
    );
  });
});

describe("createMailer", () => {
  it("defaults to the console mailer", () => {
    expect(createMailer(undefined).name).toBe("console");
    expect(createMailer("nonsense").name).toBe("console");
  });

  it("writes the whole message so the flow is demonstrable without a key", async () => {
    const log = vi.spyOn(console, "info").mockImplementation(() => {});

    await createMailer("console").send(buildBriefEmail(brief, "client@example.com"));

    expect(log).toHaveBeenCalledOnce();
    expect(log.mock.calls[0][0]).toContain("client@example.com");
    expect(log.mock.calls[0][0]).toContain("Which markets matter most");
  });
});

describe("sendBriefEmailSchema", () => {
  it("rejects a malformed address and a non-uuid brief", () => {
    expect(
      sendBriefEmailSchema.safeParse({ briefId: brief.id, email: "nope" }).success,
    ).toBe(false);
    expect(
      sendBriefEmailSchema.safeParse({ briefId: "abc", email: "a@b.com" }).success,
    ).toBe(false);
  });

  it("accepts a valid pair", () => {
    expect(
      sendBriefEmailSchema.safeParse({ briefId: brief.id, email: "a@b.com" }).success,
    ).toBe(true);
  });
});
