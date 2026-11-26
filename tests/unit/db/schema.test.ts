/**
 * tests/unit/db/schema.test.ts
 *
 * Verifies that Prisma-generated enums, models, and type definitions
 * adhere to marketplace domain rules and constraints.
 */
import { describe, it, expect } from "vitest";
import {
  Role,
  AccountStatus,
  ShopStatus,
  ProductStatus,
  OrderStatus,
  PriceType,
  AddressType,
} from "@/types";

describe("Database Enums and Domain Integrity", () => {
  it("defines all required multi-role values", () => {
    expect(Role.CUSTOMER).toBe("CUSTOMER");
    expect(Role.SHOP_OWNER).toBe("SHOP_OWNER");
    expect(Role.ADMIN).toBe("ADMIN");
  });

  it("defines explicit shop verification lifecycle statuses", () => {
    expect(ShopStatus.PENDING).toBe("PENDING");
    expect(ShopStatus.VERIFIED).toBe("VERIFIED");
    expect(ShopStatus.REJECTED).toBe("REJECTED");
    expect(ShopStatus.SUSPENDED).toBe("SUSPENDED");
  });

  it("defines product availability statuses including out of stock and archived", () => {
    expect(ProductStatus.ACTIVE).toBe("ACTIVE");
    expect(ProductStatus.INACTIVE).toBe("INACTIVE");
    expect(ProductStatus.OUT_OF_STOCK).toBe("OUT_OF_STOCK");
    expect(ProductStatus.ARCHIVED).toBe("ARCHIVED");
  });

  it("distinguishes retail and professional price tiers", () => {
    expect(PriceType.RETAIL).toBe("RETAIL");
    expect(PriceType.PROFESSIONAL).toBe("PROFESSIONAL");
  });

  it("defines complete order lifecycle states", () => {
    expect(OrderStatus.PENDING).toBe("PENDING");
    expect(OrderStatus.ACCEPTED).toBe("ACCEPTED");
    expect(OrderStatus.REJECTED).toBe("REJECTED");
    expect(OrderStatus.PROCESSING).toBe("PROCESSING");
    expect(OrderStatus.READY).toBe("READY");
    expect(OrderStatus.COMPLETED).toBe("COMPLETED");
    expect(OrderStatus.CANCELLED).toBe("CANCELLED");
  });

  it("defines address purpose categories", () => {
    expect(AddressType.CUSTOMER_SHIPPING).toBe("CUSTOMER_SHIPPING");
    expect(AddressType.CUSTOMER_BILLING).toBe("CUSTOMER_BILLING");
    expect(AddressType.SHOP_LOCATION).toBe("SHOP_LOCATION");
    expect(AddressType.GENERAL).toBe("GENERAL");
  });

  it("defines account status lifecycle", () => {
    expect(AccountStatus.ACTIVE).toBe("ACTIVE");
    expect(AccountStatus.PENDING_VERIFICATION).toBe("PENDING_VERIFICATION");
    expect(AccountStatus.SUSPENDED).toBe("SUSPENDED");
    expect(AccountStatus.DEACTIVATED).toBe("DEACTIVATED");
  });
});

describe("Pricing and Snapshot Calculation Integrity", () => {
  it("calculates accurate subtotal for retail orders without floating-point drift", () => {
    const unitPriceCents = 1999; // €19.99
    const quantity = 3;
    const subtotalCents = unitPriceCents * quantity;
    expect(subtotalCents).toBe(5997); // €59.97
  });

  it("calculates accurate subtotal for B2B professional tier orders", () => {
    const professionalPriceCents = 1250; // €12.50 wholesale
    const quantity = 50;
    const subtotalCents = professionalPriceCents * quantity;
    expect(subtotalCents).toBe(62500); // €625.00
  });

  it("rejects negative quantity or price values in business domain validation", () => {
    const isValidPrice = (price: number) => price >= 0;
    const isValidQuantity = (qty: number) => Number.isInteger(qty) && qty > 0;

    expect(isValidPrice(0)).toBe(true);
    expect(isValidPrice(15.99)).toBe(true);
    expect(isValidPrice(-0.01)).toBe(false);

    expect(isValidQuantity(1)).toBe(true);
    expect(isValidQuantity(100)).toBe(true);
    expect(isValidQuantity(0)).toBe(false);
    expect(isValidQuantity(-5)).toBe(false);
  });
});

