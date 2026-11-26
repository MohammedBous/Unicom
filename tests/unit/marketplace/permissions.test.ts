import { describe, it, expect } from "vitest";
import { canViewProfessionalPricing } from "@/modules/marketplace/permissions";
import { Role } from "@prisma/client";

describe("Marketplace Permissions — Professional Pricing Access Control", () => {
  it("denies access to null or undefined session", () => {
    expect(canViewProfessionalPricing(null)).toBe(false);
    expect(canViewProfessionalPricing(undefined)).toBe(false);
  });

  it("denies access when session has no roles", () => {
    expect(canViewProfessionalPricing({})).toBe(false);
    expect(canViewProfessionalPricing({ roles: [] })).toBe(false);
  });

  it("denies access to standard CUSTOMER role", () => {
    expect(canViewProfessionalPricing({ roles: [Role.CUSTOMER] })).toBe(false);
  });

  it("grants access to SHOP_OWNER role", () => {
    expect(canViewProfessionalPricing({ roles: [Role.SHOP_OWNER] })).toBe(true);
  });

  it("grants access to ADMIN role", () => {
    expect(canViewProfessionalPricing({ roles: [Role.ADMIN] })).toBe(true);
  });

  it("grants access when user has multiple roles including SHOP_OWNER", () => {
    expect(
      canViewProfessionalPricing({ roles: [Role.CUSTOMER, Role.SHOP_OWNER] }),
    ).toBe(true);
  });
});

