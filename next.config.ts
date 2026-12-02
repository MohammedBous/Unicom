import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable React strict mode for better development-time checks
  reactStrictMode: true,

  // Security: configure allowed image domains when image optimization is used
  images: {
    unoptimized: true,
    remotePatterns: [],
  },

  // Compiler options
  compiler: {
    // Remove console.log in production (but keep console.error and console.warn)
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },
};

export default nextConfig;

