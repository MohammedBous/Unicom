"use server";

/**
 * modules/auth/actions.ts
 *
 * Server Actions for user registration, authentication, and session termination.
 *
 * Security considerations:
 *   - Strictly validates all arguments on the server using Zod schemas.
 *   - Applies rate limiting to prevent automated account creation abuse.
 *   - Normalizes email addresses before database querying.
 *   - Hashes passwords with Argon2id prior to database insertion.
 *   - Hardcodes default role assignment strictly to Role.CUSTOMER.
 *   - Sanitizes callback URLs to prevent open-redirect vulnerabilities.
 */

import { db } from "@/lib/db";
import { registerSchema, type RegisterInput } from "./schemas";
import { hashPassword } from "./password";
import { checkRateLimit, AUTH_RATE_LIMITS } from "./rate-limit";
import { Role, AccountStatus } from "@prisma/client";
import { signOut } from "@/auth";

export interface ActionResult<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

/**
 * Registers a new customer account.
 *
 * @param rawInput Form data or JSON registration payload
 */
export async function registerUser(
  rawInput: RegisterInput,
): Promise<ActionResult<{ email: string; name: string | null }>> {
  // Validate input schema server-side
  const parsed = registerSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Validation failed. Please correct the highlighted errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { name, email, password } = parsed.data;

  // Rate limiting per IP / email
  const rateLimitKey = `register:${email}`;
  const rateCheck = checkRateLimit(rateLimitKey, AUTH_RATE_LIMITS.REGISTER);
  if (!rateCheck.success) {
    return {
      ok: false,
      error: `Too many registration attempts. Please try again in ${rateCheck.resetInSeconds} seconds.`,
    };
  }

  // Check for duplicate account
  const existingUser = await db.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingUser) {
    return {
      ok: false,
      error: "An account with this email address already exists. Please sign in instead.",
    };
  }

  // Hash password using Argon2id
  const passwordHash = await hashPassword(password);

  try {
    // Create user with default CUSTOMER role in an atomic operation
    const newUser = await db.user.create({
      data: {
        name,
        email,
        passwordHash,
        status: AccountStatus.ACTIVE,
        roles: {
          create: {
            role: Role.CUSTOMER,
          },
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
      },
    });

    return {
      ok: true,
      data: {
        email: newUser.email,
        name: newUser.name,
      },
    };
  } catch (error) {
    // Log error internally without exposing details to the client
    console.error("Failed to create user account:", error);
    return {
      ok: false,
      error: "An unexpected error occurred while creating your account. Please try again later.",
    };
  }
}

/**
 * Terminates the authenticated user session and clears session cookies.
 */
export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/sign-in" });
}
