/**
 * modules/auth/session.ts
 *
 * Server-side session retrieval and authorization helper functions.
 *
 * Security considerations:
 *   - Performs server-side session validation.
 *   - Centralizes role-based access checks.
 */

import { auth } from "@/auth";
import { UnauthorizedError, ForbiddenError } from "@/lib/errors";
import { Role, AccountStatus } from "@prisma/client";

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  roles: Role[];
  status: AccountStatus;
}

/**
 * Retrieves the currently authenticated user from the server session, if present.
 */
export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return null;
  }

  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name ?? null,
    image: session.user.image ?? null,
    roles: session.user.roles || [],
    status: session.user.status || AccountStatus.ACTIVE,
  };
}

/**
 * Asserts that the client is authenticated, throwing an UnauthorizedError if not.
 */
export async function requireUser(): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new UnauthorizedError("You must be signed in to perform this action.");
  }
  return user;
}

/**
 * Asserts that the authenticated user possesses a specific role.
 */
export async function requireRole(requiredRole: Role): Promise<AuthenticatedUser> {
  const user = await requireUser();
  if (!user.roles.includes(requiredRole)) {
    throw new ForbiddenError(
      `Access denied: you do not hold the required ${requiredRole} role.`,
    );
  }
  return user;
}

