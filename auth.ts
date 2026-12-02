/**
 * auth.ts
 *
 * Full Node.js runtime Auth.js configuration.
 * Configures the Credentials provider with Prisma database access and Argon2id.
 */

import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "@/auth.config";
import { db } from "@/lib/db";
import { loginSchema } from "@/modules/auth/schemas";
import { verifyPassword } from "@/modules/auth/password";
import {
  checkRateLimit,
  resetRateLimit,
  AUTH_RATE_LIMITS,
} from "@/modules/auth/rate-limit";
import { AccountStatus } from "@prisma/client";

class PendingApprovalError extends CredentialsSignin {
  code = "ACCOUNT_PENDING";
}

class DatabaseConnectionError extends CredentialsSignin {
  code = "DB_ERROR";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  secret: process.env.AUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        // Validate payload structure
        const parsed = loginSchema.safeParse(rawCredentials);
        if (!parsed.success) {
          return null;
        }

        const { email, password } = parsed.data;

        // Rate limiting check
        const rateLimitKey = `login:${email}`;
        const limitCheck = checkRateLimit(rateLimitKey, AUTH_RATE_LIMITS.LOGIN);
        if (!limitCheck.success) {
          throw new Error("RATE_LIMITED");
        }

        // Query user with their assigned roles
        let user;
        try {
          user = await db.user.findUnique({
            where: { email },
            include: {
              roles: true,
            },
          });
        } catch (error) {
          console.error("Database error during sign-in:", error);
          throw new DatabaseConnectionError();
        }

        // Generic failure: avoid revealing whether email exists
        if (!user || !user.passwordHash) {
          return null;
        }

        // Deny access to pending, suspended, or deactivated accounts
        if (user.status === AccountStatus.PENDING_VERIFICATION) {
          throw new PendingApprovalError();
        }
        if (
          user.status === AccountStatus.SUSPENDED ||
          user.status === AccountStatus.DEACTIVATED
        ) {
          return null;
        }

        // Constant-time password hash verification
        const isValid = await verifyPassword(password, user.passwordHash);
        if (!isValid) {
          return null;
        }

        // Reset rate limiter on successful login
        resetRateLimit(rateLimitKey);

        const roles = user.roles.map((r) => r.role);

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          roles,
          status: user.status,
        };
      },
    }),
  ],
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === "production"
          ? "__Secure-authjs.session-token"
          : "authjs.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
});
