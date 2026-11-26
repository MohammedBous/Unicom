import { describe, it, expect } from "vitest";
import { registerSchema, loginSchema } from "@/modules/auth/schemas";

describe("Registration Schema Validation", () => {
  const validData = {
    name: "Alex Dupont",
    email: "alex.dupont@example.com",
    password: "Password123!",
    confirmPassword: "Password123!",
  };

  it("accepts valid registration input", () => {
    const result = registerSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("alex.dupont@example.com");
      expect(result.data.name).toBe("Alex Dupont");
    }
  });

  it("normalizes email to lowercase and trims whitespace", () => {
    const result = registerSchema.safeParse({
      ...validData,
      email: "  ALEX.DUPONT@Example.COM  ",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("alex.dupont@example.com");
    }
  });

  it("rejects invalid email formats", () => {
    const result = registerSchema.safeParse({
      ...validData,
      email: "invalid-email-format",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.email).toBeDefined();
    }
  });

  it("rejects passwords shorter than 8 characters", () => {
    const result = registerSchema.safeParse({
      ...validData,
      password: "P1!",
      confirmPassword: "P1!",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.password).toBeDefined();
    }
  });

  it("rejects passwords missing an uppercase letter", () => {
    const result = registerSchema.safeParse({
      ...validData,
      password: "password123!",
      confirmPassword: "password123!",
    });
    expect(result.success).toBe(false);
  });

  it("rejects passwords missing a lowercase letter", () => {
    const result = registerSchema.safeParse({
      ...validData,
      password: "PASSWORD123!",
      confirmPassword: "PASSWORD123!",
    });
    expect(result.success).toBe(false);
  });

  it("rejects passwords missing a number", () => {
    const result = registerSchema.safeParse({
      ...validData,
      password: "PasswordSecret!",
      confirmPassword: "PasswordSecret!",
    });
    expect(result.success).toBe(false);
  });

  it("rejects passwords missing a special character", () => {
    const result = registerSchema.safeParse({
      ...validData,
      password: "Password1234",
      confirmPassword: "Password1234",
    });
    expect(result.success).toBe(false);
  });

  it("rejects mismatched passwords", () => {
    const result = registerSchema.safeParse({
      ...validData,
      confirmPassword: "DifferentPassword123!",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.confirmPassword).toContain(
        "Passwords do not match",
      );
    }
  });

  it("strictly forbids and rejects client-submitted roles", () => {
    const inputWithRole = {
      ...validData,
      role: "ADMIN",
    };
    const result = registerSchema.safeParse(inputWithRole);
    expect(result.success).toBe(false);
  });
});

describe("Login Schema Validation", () => {
  it("accepts valid login input", () => {
    const result = loginSchema.safeParse({
      email: "user@example.com",
      password: "Password123!",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid login email", () => {
    const result = loginSchema.safeParse({
      email: "not-an-email",
      password: "Password123!",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty password", () => {
    const result = loginSchema.safeParse({
      email: "user@example.com",
      password: "",
    });
    expect(result.success).toBe(false);
  });
});

