import { Role } from "@prisma/client";

/**
 * modules/marketplace/permissions.ts
 *
 * Authorization rules governing marketplace features.
 *
 * Security requirement:
 *   - Professional pricing must NEVER be exposed to anonymous or regular customer users.
 *   - Only authenticated users with Role.SHOP_OWNER or Role.ADMIN are authorized
 *     to view wholesale / professional prices.
 */

export interface UserSessionContext {
  id?: string;
  roles?: Role[];
}

/**
 * Determines whether a given user session is permitted to see B2B professional prices.
 *
 * @param user The current session user object, or null/undefined if unauthenticated.
 * @returns boolean True if authorized, false otherwise.
 */
export function canViewProfessionalPricing(
  user?: UserSessionContext | null,
): boolean {
  if (!user || !user.roles || !Array.isArray(user.roles)) {
    return false;
  }

  return (
    user.roles.includes(Role.SHOP_OWNER) || user.roles.includes(Role.ADMIN)
  );
}

