import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "@/modules/auth/password";

describe("Password Hashing with Argon2id", () => {
  it("generates an Argon2id formatted hash", async () => {
    const password = "StrongPassword123!";
    const hash = await hashPassword(password);

    expect(hash).toBeDefined();
    expect(typeof hash).toBe("string");
    expect(hash.startsWith("$argon2id$")).toBe(true);
  });

  it("verifies a valid matching password successfully", async () => {
    const password = "SecretPassw0rd#2026";
    const hash = await hashPassword(password);

    const isValid = await verifyPassword(password, hash);
    expect(isValid).toBe(true);
  });

  it("rejects an invalid non-matching password", async () => {
    const password = "CorrectPassword123!";
    const wrongPassword = "WrongPassword123!";
    const hash = await hashPassword(password);

    const isValid = await verifyPassword(wrongPassword, hash);
    expect(isValid).toBe(false);
  });

  it("rejects empty or malformed inputs securely", async () => {
    await expect(hashPassword("")).rejects.toThrow();

    const isValidWithEmptyPass = await verifyPassword("", "$argon2id$invalid");
    expect(isValidWithEmptyPass).toBe(false);

    const isValidWithMalformedHash = await verifyPassword("pass", "not-a-hash");
    expect(isValidWithMalformedHash).toBe(false);
  });
});

