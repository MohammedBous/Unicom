/**
 * lib/db.ts
 *
 * Singleton Prisma client for server-side database access.
 *
 * Security notes:
 *   - This file MUST only be imported in Server Components, API routes,
 *     Server Actions, or other server-side modules.
 *   - Never import this file in files that are used client-side.
 *   - The DATABASE_URL environment variable must never be exposed to the browser.
 *
 * Pattern: We use a global singleton to prevent creating too many database
 * connections during Next.js hot-reload in development.
 */
import { PrismaClient } from "@prisma/client";

// Prevent TypeScript from complaining about the global declaration
declare global {
  var __prisma: PrismaClient | undefined;
}

function createPrismaClient(): PrismaClient {
  return new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });
}

/**
 * The application's Prisma client instance.
 *
 * In development, the client is attached to the global object to survive
 * module hot-reloads. In production, a new client is created once per
 * process (module is cached by Node.js).
 */
export const db: PrismaClient =
  process.env.NODE_ENV === "production"
    ? createPrismaClient()
    : (globalThis.__prisma ??= createPrismaClient());

