import { describe, it, expect, beforeEach } from "vitest";
import {
  checkRateLimit,
  resetRateLimit,
  type RateLimitOptions,
} from "@/modules/auth/rate-limit";

describe("Authentication Rate Limiting", () => {
  const testKey = "test:user@example.com";
  const testOptions: RateLimitOptions = {
    maxAttempts: 3,
    windowMs: 5000,
  };

  beforeEach(() => {
    resetRateLimit(testKey);
  });

  it("allows requests below the maximum attempts threshold", () => {
    const first = checkRateLimit(testKey, testOptions);
    expect(first.success).toBe(true);
    expect(first.remaining).toBe(2);

    const second = checkRateLimit(testKey, testOptions);
    expect(second.success).toBe(true);
    expect(second.remaining).toBe(1);

    const third = checkRateLimit(testKey, testOptions);
    expect(third.success).toBe(true);
    expect(third.remaining).toBe(0);
  });

  it("blocks requests that exceed the limit", () => {
    // Fill up attempts
    checkRateLimit(testKey, testOptions);
    checkRateLimit(testKey, testOptions);
    checkRateLimit(testKey, testOptions);

    // 4th attempt should be blocked
    const fourth = checkRateLimit(testKey, testOptions);
    expect(fourth.success).toBe(false);
    expect(fourth.remaining).toBe(0);
    expect(fourth.resetInSeconds).toBeGreaterThan(0);
  });

  it("resets attempts when explicitly requested", () => {
    checkRateLimit(testKey, testOptions);
    checkRateLimit(testKey, testOptions);
    checkRateLimit(testKey, testOptions);

    resetRateLimit(testKey);

    const afterReset = checkRateLimit(testKey, testOptions);
    expect(afterReset.success).toBe(true);
    expect(afterReset.remaining).toBe(2);
  });
});

