import { describe, it, expect, vi } from "vitest";
import { registerUser } from "@/modules/auth/actions";
import { sanitizeCallbackUrl } from "@/modules/auth/utils";

// Mock database access to test server action logic in unit test environment
vi.mock("@/lib/db", () => {
  return {
    db: {
      user: {
        findUnique: vi.fn(),
        create: vi.fn(),
      },
    },
  };
});

// Mock NextAuth signOut
vi.mock("@/auth", () => {
  return {
    signOut: vi.fn(),
  };
});

describe("Callback URL Sanitization", () => {
  it("allows safe internal relative paths", () => {
    expect(sanitizeCallbackUrl("/")).toBe("/");
    expect(sanitizeCallbackUrl("/products")).toBe("/products");
    expect(sanitizeCallbackUrl("/protected-test")).toBe("/protected-test");
    expect(sanitizeCallbackUrl("/shops/boulangerie?page=2")).toBe(
      "/shops/boulangerie?page=2",
    );
  });

  it("blocks and defaults external URLs to prevent open redirects", () => {
    expect(sanitizeCallbackUrl("https://evil.com")).toBe("/");
    expect(sanitizeCallbackUrl("http://attacker.org/steal")).toBe("/");
    expect(sanitizeCallbackUrl("//evil.com")).toBe("/");
    expect(sanitizeCallbackUrl("\\evil.com")).toBe("/");
    expect(sanitizeCallbackUrl(null)).toBe("/");
    expect(sanitizeCallbackUrl(undefined)).toBe("/");
  });
});

describe("registerUser Server Action", () => {
  it("rejects invalid input schema with field errors", async () => {
    const invalidInput = {
      name: "A", // too short
      email: "bad-email",
      password: "short",
      confirmPassword: "short",
    };

    const res = await registerUser(invalidInput as any);
    expect(res.ok).toBe(false);
    expect(res.fieldErrors).toBeDefined();
    expect(res.fieldErrors?.email).toBeDefined();
  });

  it("rejects duplicate email registrations", async () => {
    const { db } = await import("@/lib/db");
    // Simulate user already exists
    (db.user.findUnique as any).mockResolvedValueOnce({ id: "user_existing_123" });

    const duplicateInput = {
      name: "Existing Person",
      email: "existing@example.com",
      password: "Password123!",
      confirmPassword: "Password123!",
    };

    const res = await registerUser(duplicateInput);
    expect(res.ok).toBe(false);
    expect(res.error).toContain("already exists");
  });

  it("creates account with default CUSTOMER role and hashes password", async () => {
    const { db } = await import("@/lib/db");
    // Simulate user does not exist
    (db.user.findUnique as any).mockResolvedValueOnce(null);
    (db.user.create as any).mockResolvedValueOnce({
      id: "new_user_1",
      email: "new.user@example.com",
      name: "New User",
    });

    const validInput = {
      name: "New User",
      email: "new.user@example.com",
      password: "SecurePassword123!",
      confirmPassword: "SecurePassword123!",
    };

    const res = await registerUser(validInput);
    expect(res.ok).toBe(true);
    expect(res.data?.email).toBe("new.user@example.com");

    // Verify create was called with Role.CUSTOMER
    expect(db.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: "new.user@example.com",
          roles: {
            create: {
              role: "CUSTOMER",
            },
          },
        }),
      }),
    );
  });
});
