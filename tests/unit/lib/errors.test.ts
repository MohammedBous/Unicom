/**
 * tests/unit/lib/errors.test.ts
 *
 * Unit tests for application error types.
 */
import { describe, it, expect } from "vitest";
import {
  AppError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
  ValidationError,
} from "@/lib/errors";

describe("AppError", () => {
  it("has a code property", () => {
    const err = new AppError("Something went wrong", "GENERIC");
    expect(err.code).toBe("GENERIC");
    expect(err.message).toBe("Something went wrong");
    expect(err).toBeInstanceOf(Error);
  });
});

describe("NotFoundError", () => {
  it("includes resource name in message", () => {
    const err = new NotFoundError("Shop");
    expect(err.message).toContain("Shop");
    expect(err.code).toBe("NOT_FOUND");
  });

  it("includes id in message when provided", () => {
    const err = new NotFoundError("Product", "abc-123");
    expect(err.message).toContain("abc-123");
  });
});

describe("UnauthorizedError", () => {
  it("has correct code", () => {
    const err = new UnauthorizedError();
    expect(err.code).toBe("UNAUTHORIZED");
  });
});

describe("ForbiddenError", () => {
  it("has correct code", () => {
    const err = new ForbiddenError();
    expect(err.code).toBe("FORBIDDEN");
  });
});

describe("ValidationError", () => {
  it("stores field errors", () => {
    const err = new ValidationError("Invalid input", { email: ["Required"] });
    expect(err.fieldErrors).toEqual({ email: ["Required"] });
    expect(err.code).toBe("VALIDATION_ERROR");
  });
});

