/**
 * modules/auth/utils.ts
 *
 * Pure utility functions for authentication and navigation security.
 */

/**
 * Sanitizes a redirect URL to prevent open redirect attacks.
 * Only allows relative paths that do not begin with double slashes.
 */
export function sanitizeCallbackUrl(url?: string | null): string {
  if (!url || typeof url !== "string") {
    return "/";
  }

  // Must begin with a single slash and not double slash or backslash
  if (url.startsWith("/") && !url.startsWith("//") && !url.includes("\\")) {
    return url;
  }

  return "/";
}

