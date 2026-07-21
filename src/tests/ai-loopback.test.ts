// @vitest-environment node
import { createServer, type Server } from "node:http";
import { afterEach, describe, expect, it, vi } from "vitest";

import { generateBrief } from "@/lib/ai";
import { BeyondXService, BudgetRange } from "@/lib/constants";
import { briefResultSchema, type BriefFormInput } from "@/lib/schemas";
import { isoDateInDays } from "@/lib/utils";

const input: BriefFormInput = {
  companyName: "Acme Foods",
  sector: "FMCG",
  objective: "Launch a new snack line across the GCC within two quarters.",
  audience: "Urban millennials aged 25-35",
  neededServices: [BeyondXService.BrandingIdentity],
  budgetRange: BudgetRange.From15kTo30k,
  desiredDeadline: isoDateInDays(60),
};

const brief = {
  summary: {
    executiveSummary: "Acme Foods wants a GCC snack launch inside two quarters.",
    keyChallenge: "A crowded shelf with little differentiation.",
    proposedApproach: "Position first, then build the identity and the campaign.",
    estimatedScope: "One brand track inside the stated budget band.",
  },
  discoveryQuestions: [
    "Which markets matter most in the first wave?",
    "Who signs off on the final creative direction?",
    "What does success look like in twelve weeks?",
    "Which competitors do you measure yourself against?",
  ],
};

let server: Server;
const received: { headers: Record<string, unknown>; body: string }[] = [];

/** A real OpenAI-compatible server on an ephemeral port — no mocked fetch. */
async function startServer(
  handler: (body: string) => { status: number; payload: unknown; delayMs?: number },
) {
  server = createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      received.push({ headers: req.headers, body });
      const { status, payload, delayMs = 0 } = handler(body);
      setTimeout(() => {
        res.writeHead(status, { "content-type": "application/json" });
        res.end(JSON.stringify(payload));
      }, delayMs);
    });
  });

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));

  const { port } = server.address() as { port: number };
  vi.stubEnv("AI_PROVIDER", "openai");
  vi.stubEnv("OPENAI_API_KEY", "sk-loopback");
  vi.stubEnv("OPENAI_MODEL", "test-model");
  vi.stubEnv("OPENAI_BASE_URL", `http://127.0.0.1:${port}/v1`);
}

afterEach(async () => {
  received.length = 0;
  vi.unstubAllEnvs();
  await new Promise((resolve) => server.close(resolve));
});

describe("generateBrief over a real HTTP connection", () => {
  it("completes the round trip and validates the reply", async () => {
    await startServer(() => ({
      status: 200,
      payload: { choices: [{ message: { content: JSON.stringify(brief) } }] },
    }));

    const { result, provider } = await generateBrief(input);

    expect(provider).toBe("openai");
    expect(briefResultSchema.safeParse(result).success).toBe(true);
    expect(result.summary.keyChallenge).toBe(brief.summary.keyChallenge);
  });

  it("actually sends the auth header and the delimited prompt on the wire", async () => {
    await startServer(() => ({
      status: 200,
      payload: { choices: [{ message: { content: JSON.stringify(brief) } }] },
    }));

    await generateBrief(input);

    expect(received[0].headers.authorization).toBe("Bearer sk-loopback");
    expect(received[0].headers["content-type"]).toBe("application/json");
    expect(received[0].body).toContain("<enquiry>");
    expect(received[0].body).toContain("Acme Foods");
  });

  it("retries a 503 once and succeeds on the second attempt", async () => {
    let calls = 0;
    await startServer(() => {
      calls += 1;
      return calls === 1
        ? { status: 503, payload: { error: "overloaded" } }
        : {
            status: 200,
            payload: { choices: [{ message: { content: JSON.stringify(brief) } }] },
          };
    });

    const { provider } = await generateBrief(input);

    expect(calls).toBe(2);
    expect(provider).toBe("openai");
  });

  it("does not retry a 400: a bad request will not fix itself", async () => {
    let calls = 0;
    await startServer(() => {
      calls += 1;
      return { status: 400, payload: { error: "bad model" } };
    });

    const { provider } = await generateBrief(input);

    expect(calls).toBe(1);
    expect(provider).toBe("openai-fallback-mock");
  });

  it("gives up after the retry and falls back", async () => {
    let calls = 0;
    await startServer(() => {
      calls += 1;
      return { status: 429, payload: { error: "slow down" } };
    });

    const { provider } = await generateBrief(input);

    expect(calls).toBe(2);
    expect(provider).toBe("openai-fallback-mock");
  });

  it("falls back to the mock when the server errors", async () => {
    await startServer(() => ({ status: 503, payload: { error: "overloaded" } }));

    const { provider, result } = await generateBrief(input);

    expect(provider).toBe("openai-fallback-mock");
    expect(briefResultSchema.safeParse(result).success).toBe(true);
  });

  it("aborts and falls back when the server outruns the timeout", async () => {
    vi.stubEnv("LLM_TIMEOUT_MS", "150");
    await startServer(() => ({
      status: 200,
      payload: { choices: [{ message: { content: JSON.stringify(brief) } }] },
      delayMs: 1500,
    }));

    const startedAt = Date.now();
    const { provider } = await generateBrief(input);

    expect(provider).toBe("openai-fallback-mock");
    expect(Date.now() - startedAt).toBeLessThan(1000);
  });
});
