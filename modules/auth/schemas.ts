/**
 * modules/auth/schemas.ts
 *
 * Runtime validation schemas for authentication flows using Zod.
 *
 * Security considerations:
 *   - Enforces a strong password policy (min 8 chars, uppercase, lowercase, digit, special char).
 *   - Limits maximum password length to 128 chars to mitigate CPU exhaustion / DoS attacks.
 *   - Client-submitted roles are strictly forbidden and rejected if present.
 *   - Email addresses are normalized (trimmed and lowercased).
 */

import { z } from "zod";

const passwordPolicy = z
  .string()
  .min(8, "Password must be at least 8 characters long")
  .max(128, "Password must not exceed 128 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one digit")
  .regex(
    /[^A-Za-z0-9]/,
    "Password must contain at least one special character (e.g. !@#$%^&*)",
  );

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(100, "Full name must not exceed 100 characters"),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please provide a valid email address")
      .max(255, "Email address must not exceed 255 characters"),
    password: passwordPolicy,
    confirmPassword: z.string().min(1, "Please confirm your password"),
    accountType: z.enum(["CUSTOMER", "SHOP_OWNER"]).optional(),
    shopName: z.string().trim().max(120, "Shop name must not exceed 120 characters").optional(),
  })
  .strict()
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine(
    (data) =>
      data.accountType !== "SHOP_OWNER" ||
      (data.shopName && data.shopName.trim().length >= 2),
    {
      message: "Shop name must be at least 2 characters for shop accounts",
      path: ["shopName"],
    },
  );

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address"),
    password: z.string().min(1, "Password is required"),
  })
  .strict();

export type LoginInput = z.infer<typeof loginSchema>;

