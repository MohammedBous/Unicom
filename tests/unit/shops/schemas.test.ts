import { describe, it, expect } from "vitest";
import { registerShopSchema, updateShopSchema, reviewShopSchema } from "@/modules/shops/schemas";
import { ShopStatus } from "@prisma/client";

describe("Shop Schemas Validation", () => {
  it("validates a correct shop registration payload", () => {
    const valid = {
      name: "Green Valley Farm",
      description: "Organic local vegetables and herbs",
      category: "Fresh Produce & Organic",
      contactPhone: "+33 1 23 45 67 89",
      contactEmail: "contact@greenvalley.fr",
      street: "12 Rue des Champs",
      city: "Lyon",
      postalCode: "69001",
      country: "FR",
    };

    const res = registerShopSchema.safeParse(valid);
    expect(res.success).toBe(true);
  });

  it("fails if required fields are missing", () => {
    const invalid = {
      name: "G", // too short
      category: "",
      street: "",
    };

    const res = registerShopSchema.safeParse(invalid);
    expect(res.success).toBe(false);
    if (!res.success) {
      const errors = res.error.flatten().fieldErrors;
      expect(errors.name).toBeDefined();
      expect(errors.contactPhone).toBeDefined();
      expect(errors.street).toBeDefined();
    }
  });

  it("validates admin review schema strictly", () => {
    const valid = {
      shopId: "shop_123",
      status: ShopStatus.VERIFIED,
      notes: "Documents verified",
    };
    expect(reviewShopSchema.safeParse(valid).success).toBe(true);

    const invalid = {
      shopId: "shop_123",
      status: "INVALID_STATUS",
    };
    expect(reviewShopSchema.safeParse(invalid).success).toBe(false);
  });
});

