import type { NextAuthConfig } from "next-auth";

/**
 * auth.config.ts
 *
 * Lightweight, edge-compatible authentication configuration.
 * Contains callbacks and route protection rules suitable for Next.js middleware.
 */
export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/sign-in",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const pathname = nextUrl.pathname;

      // Protected customer/vendor routes
      const isProtected =
        pathname.startsWith("/protected-test") ||
        pathname.startsWith("/profile") ||
        pathname.startsWith("/dashboard") ||
        pathname.startsWith("/orders") ||
        pathname.startsWith("/shops/register");

      if (isProtected && !isLoggedIn) {
        return false;
      }

      // Admin only routes
      if (pathname.startsWith("/admin")) {
        const roles = (auth?.user as any)?.roles || [];
        return isLoggedIn && roles.includes("ADMIN");
      }

      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.roles = user.roles;
        token.status = user.status;
      }
      return token;
    },
    session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.roles = (token.roles as any) || [];
        session.user.status = token.status as any;
      }
      return session;
    },
  },
  providers: [], // Providers requiring Node.js runtime are configured in auth.ts
};

