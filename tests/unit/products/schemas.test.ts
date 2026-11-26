import { describe, it, expect } from "vitest";
import { createProductSchema, updateProductSchema } from "@/modules/products/schemas";

describe("Product Schemas", () => {
  it("validates a proper product payload", () => {
    const valid = {
      shopId: "shop_123",
      name: "Artisan Baguette",
      category: "Artisanal Bakery & Pastry",
      retailPrice: 2.5,
      professionalPrice: 1.5,
      stockQuantity: 50,
      images: ["https://example.com/baguette.jpg"],
    };

    const res = createProductSchema.safeParse(valid);
    expect(res.success).toBe(true);
  });

  it("fails if prices or stock are negative", () => {
    const invalid = {
      shopId: "shop_123",
      name: "Artisan Baguette",
      category: "Bakery",
      retailPrice: -5,
      stockQuantity: -10,
    };

    const res = createProductSchema.safeParse(invalid);
    expect(res.success).toBe(false);
    if (!res.success) {
      const errs = res.error.flatten().fieldErrors;
      expect(errs.retailPrice).toBeDefined();
      expect(errs.stockQuantity).toBeDefined();
    }
  });

  it("validates update product schema", () => {
    const validUpdate = {
      productId: "prod_123",
      retailPrice: 3.0,
      stockQuantity: 20,
    };
    expect(updateProductSchema.safeParse(validUpdate).success).toBe(true);
  });
});

