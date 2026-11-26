import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: [
    /*
     * Match protected routes and exclude static files, image optimizations,
     * and Next.js internal endpoints.
     */
    "/protected-test/:path*",
    "/profile/:path*",
    "/dashboard/:path*",
    "/admin/:path*",
    "/orders/:path*",
    "/shops/register/:path*",
  ],
};

