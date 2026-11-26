/**
 * lib/env.ts
 *
 * Validated, typed server-side environment configuration.
 *
 * Security notes:
 *   - This module is SERVER-ONLY. It must never be imported by client code.
 *   - It reads process.env at module load time (server startup).
 *   - If required variables are missing, the application fails fast with a
 *     clear error message rather than silently running in a broken state.
 *   - Variables prefixed with NEXT_PUBLIC_ are intentionally public and
 *     will be bundled into the client. Add them here only if that is intended.
 */
import { z } from "zod";

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  // Database — server-only, must never be exposed to the browser
  DATABASE_URL: z.string().url("DATABASE_URL must be a valid connection URL"),

  // Authentication — server-only secret
  AUTH_SECRET: z
    .string()
    .min(32, "AUTH_SECRET must be at least 32 characters long"),
});

/**
 * Parsed and validated server environment variables.
 *
 * Call this at server startup or in server-side code. Accessing these values
 * guarantees they are present and well-formed.
 */
function parseServerEnv() {
  const result = serverEnvSchema.safeParse(process.env);

  if (!result.success) {
    console.error(
      "❌ Invalid server environment configuration:",
      result.error.flatten().fieldErrors,
    );
    throw new Error(
      "Application cannot start: required environment variables are missing or invalid. " +
        "Check your .env.local file against .env.example.",
    );
  }

  return result.data;
}

/**
 * Validated server environment. Import this instead of accessing process.env
 * directly in server-side code.
 *
 * @example
 * import { serverEnv } from "@/lib/env";
 * const dbUrl = serverEnv.DATABASE_URL;
 */
export const serverEnv = parseServerEnv();

