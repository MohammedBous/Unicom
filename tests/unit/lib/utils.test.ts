/**
 * tests/unit/lib/utils.test.ts
 *
 * Unit tests for shared utility functions.
 */
import { describe, it, expect } from "vitest";
import { cn, formatPrice, truncate } from "@/lib/utils";

describe("cn()", () => {
  it("merges class names", () => {
    expect(cn("px-4", "py-2")).toBe("px-4 py-2");
  });

  it("resolves Tailwind conflicts (last wins)", () => {
    expect(cn("px-4", "px-8")).toBe("px-8");
  });

  it("handles conditional classes", () => {
    expect(cn("base", false && "skip", "end")).toBe("base end");
  });

  it("handles undefined and null gracefully", () => {
    expect(cn("base", undefined, null as unknown as string)).toBe("base");
  });
});

describe("formatPrice()", () => {
  it("formats cents as euros", () => {
    const result = formatPrice(1999);
    expect(result).toContain("19");
    expect(result).toContain("99");
  });

  it("formats zero correctly", () => {
    const result = formatPrice(0);
    expect(result).toContain("0");
  });
});

describe("truncate()", () => {
  it("returns the string unchanged when within limit", () => {
    expect(truncate("Hello", 10)).toBe("Hello");
  });

  it("truncates and appends ellipsis when over limit", () => {
    const result = truncate("Hello World", 8);
    expect(result).toHaveLength(8);
    expect(result.endsWith("…")).toBe(true);
  });

  it("returns the string unchanged when exactly at limit", () => {
    expect(truncate("Hello", 5)).toBe("Hello");
  });
});

