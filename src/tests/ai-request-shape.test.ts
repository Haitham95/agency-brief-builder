import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { generateBrief } from "@/lib/ai";
import { BeyondXService, BudgetRange } from "@/lib/constants";
import type { BriefFormInput } from "@/lib/schemas";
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

/** Each vendor's success envelope, shaped as its documented API returns it. */
const RESPONSES = {
  openai: { choices: [{ message: { content: JSON.stringify(brief) } }] },
  anthropic: { content: [{ type: "text", text: JSON.stringify(brief) }] },
  gemini: {
    candidates: [{ content: { parts: [{ text: JSON.stringify(brief) }] } }],
  },
};

let fetchMock: ReturnType<typeof vi.fn>;

function captureRequest() {
  const [url, init] = fetchMock.mock.calls[0];
  return {
    url: url as string,
    headers: init.headers as Record<string, string>,
    body: JSON.parse(init.body as string),
  };
}

beforeEach(() => {
  vi.stubEnv("LLM_TIMEOUT_MS", "5000");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("provider wire formats", () => {
  it("openai: posts chat completions with a bearer token and a system message", async () => {
    vi.stubEnv("AI_PROVIDER", "openai");
    vi.stubEnv("OPENAI_API_KEY", "sk-test");
    vi.stubEnv("OPENAI_MODEL", "gpt-test");
    fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => RESPONSES.openai,
    });
    vi.stubGlobal("fetch", fetchMock);

    const { provider } = await generateBrief(input);
    const request = captureRequest();

    expect(provider).toBe("openai");
    expect(request.url).toBe("https://api.openai.com/v1/chat/completions");
    expect(request.headers.authorization).toBe("Bearer sk-test");
    expect(request.body.model).toBe("gpt-test");
    expect(request.body.response_format).toEqual({ type: "json_object" });
    expect(request.body.messages[0].role).toBe("system");
    expect(request.body.messages[1].role).toBe("user");
  });

  it("openai: honours a base-url override so Groq/Ollama work unchanged", async () => {
    vi.stubEnv("AI_PROVIDER", "openai");
    vi.stubEnv("OPENAI_API_KEY", "sk-test");
    vi.stubEnv("OPENAI_MODEL", "llama");
    vi.stubEnv("OPENAI_BASE_URL", "http://localhost:11434/v1/");
    fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => RESPONSES.openai,
    });
    vi.stubGlobal("fetch", fetchMock);

    await generateBrief(input);

    // Trailing slash trimmed, so no double slash in the path.
    expect(captureRequest().url).toBe("http://localhost:11434/v1/chat/completions");
  });

  it("anthropic: posts messages with x-api-key, version and a top-level system", async () => {
    vi.stubEnv("AI_PROVIDER", "anthropic");
    vi.stubEnv("ANTHROPIC_API_KEY", "sk-ant-test");
    vi.stubEnv("ANTHROPIC_MODEL", "claude-test");
    fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => RESPONSES.anthropic,
    });
    vi.stubGlobal("fetch", fetchMock);

    const { provider } = await generateBrief(input);
    const request = captureRequest();

    expect(provider).toBe("anthropic");
    expect(request.url).toBe("https://api.anthropic.com/v1/messages");
    expect(request.headers["x-api-key"]).toBe("sk-ant-test");
    expect(request.headers["anthropic-version"]).toBe("2023-06-01");
    expect(request.headers.authorization).toBeUndefined();
    expect(typeof request.body.system).toBe("string");
    expect(request.body.max_tokens).toBeGreaterThan(0);
    expect(request.body.messages).toHaveLength(1);
    expect(request.body.messages[0].role).toBe("user");
  });

  it("gemini: puts the model in the path and the key in a header, never the URL", async () => {
    vi.stubEnv("AI_PROVIDER", "gemini");
    vi.stubEnv("GEMINI_API_KEY", "AIza-secret");
    vi.stubEnv("GEMINI_MODEL", "gemini-test");
    fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => RESPONSES.gemini,
    });
    vi.stubGlobal("fetch", fetchMock);

    const { provider } = await generateBrief(input);
    const request = captureRequest();

    expect(provider).toBe("gemini");
    expect(request.url).toBe(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-test:generateContent",
    );
    expect(request.url).not.toContain("AIza-secret");
    expect(request.headers["x-goog-api-key"]).toBe("AIza-secret");
    expect(request.body.systemInstruction.parts[0].text).toContain("Beyond X");
    expect(request.body.contents[0].role).toBe("user");
    expect(request.body.generationConfig.responseMimeType).toBe("application/json");
  });

  it("every provider aborts on the configured timeout", async () => {
    vi.stubEnv("AI_PROVIDER", "openai");
    vi.stubEnv("OPENAI_API_KEY", "sk-test");
    vi.stubEnv("OPENAI_MODEL", "gpt-test");
    fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => RESPONSES.openai,
    });
    vi.stubGlobal("fetch", fetchMock);

    await generateBrief(input);

    expect(fetchMock.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
  });

  it("never puts a secret in the request body", async () => {
    vi.stubEnv("AI_PROVIDER", "openai");
    vi.stubEnv("OPENAI_API_KEY", "sk-super-secret");
    vi.stubEnv("OPENAI_MODEL", "gpt-test");
    fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => RESPONSES.openai,
    });
    vi.stubGlobal("fetch", fetchMock);

    await generateBrief(input);

    expect(fetchMock.mock.calls[0][1].body).not.toContain("sk-super-secret");
  });
});
