/**
 * modules/auth/rate-limit.ts
 *
 * Sliding-window in-memory rate limiter for authentication endpoints.
 * Protects against brute-force attacks and credential stuffing.
 *
 * In production clusters, this can be backed by Redis / Key-Value store.
 */

interface RateLimitRecord {
  attempts: number[];
}

const store = new Map<string, RateLimitRecord>();

export interface RateLimitOptions {
  /** Maximum allowed attempts within the window */
  maxAttempts: number;
  /** Window duration in milliseconds */
  windowMs: number;
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetInSeconds: number;
}

/**
 * Checks and records an attempt for a given rate limit key.
 *
 * @param key Unique identifier (e.g. `login:user@example.com` or `register:ip`)
 * @param options Rate limit threshold and window
 */
export function checkRateLimit(
  key: string,
  options: RateLimitOptions,
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - options.windowMs;

  let record = store.get(key);
  if (!record) {
    record = { attempts: [] };
    store.set(key, record);
  }

  // Filter out attempts outside the current window
  record.attempts = record.attempts.filter((timestamp) => timestamp > windowStart);

  if (record.attempts.length >= options.maxAttempts) {
    const oldestAttempt = record.attempts[0];
    const resetInSeconds = Math.ceil((oldestAttempt + options.windowMs - now) / 1000);

    return {
      success: false,
      remaining: 0,
      resetInSeconds: Math.max(1, resetInSeconds),
    };
  }

  // Record this attempt
  record.attempts.push(now);

  return {
    success: true,
    remaining: options.maxAttempts - record.attempts.length,
    resetInSeconds: Math.ceil(options.windowMs / 1000),
  };
}

/**
 * Clears recorded attempts for a key upon successful authentication.
 */
export function resetRateLimit(key: string): void {
  store.delete(key);
}

/**
 * Standard rate limit profiles for auth operations.
 */
export const AUTH_RATE_LIMITS = {
  // Max 5 login attempts per 15 minutes per email/IP
  LOGIN: {
    maxAttempts: 5,
    windowMs: 15 * 60 * 1000,
  },
  // Max 5 registration attempts per 15 minutes per IP
  REGISTER: {
    maxAttempts: 5,
    windowMs: 15 * 60 * 1000,
  },
} as const;

