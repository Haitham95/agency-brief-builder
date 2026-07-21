import { afterEach, describe, expect, it, vi } from "vitest";

import { checkRateLimit } from "@/lib/rate-limit";

afterEach(() => {
  vi.useRealTimers();
});

describe("checkRateLimit", () => {
  it("allows up to the limit and blocks the next attempt", () => {
    const key = `allow-${Math.random()}`;

    expect([1, 2, 3].map(() => checkRateLimit(key, 3, 60_000))).toEqual([
      true,
      true,
      true,
    ]);
    expect(checkRateLimit(key, 3, 60_000)).toBe(false);
  });

  it("keeps separate budgets per key", () => {
    const suffix = Math.random();

    expect(checkRateLimit(`a-${suffix}`, 1, 60_000)).toBe(true);
    expect(checkRateLimit(`a-${suffix}`, 1, 60_000)).toBe(false);
    expect(checkRateLimit(`b-${suffix}`, 1, 60_000)).toBe(true);
  });

  it("lets the window slide so a blocked caller recovers", () => {
    vi.useFakeTimers();
    const key = `slide-${Math.random()}`;

    expect(checkRateLimit(key, 2, 1_000)).toBe(true);
    expect(checkRateLimit(key, 2, 1_000)).toBe(true);
    expect(checkRateLimit(key, 2, 1_000)).toBe(false);

    vi.advanceTimersByTime(1_001);

    expect(checkRateLimit(key, 2, 1_000)).toBe(true);
  });

  it("does not let a blocked caller extend their own block", () => {
    vi.useFakeTimers();
    const key = `nopush-${Math.random()}`;

    checkRateLimit(key, 1, 1_000);
    // Hammering while blocked must not record new timestamps.
    for (let i = 0; i < 20; i += 1) checkRateLimit(key, 1, 1_000);

    vi.advanceTimersByTime(1_001);

    expect(checkRateLimit(key, 1, 1_000)).toBe(true);
  });
});
