import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import {
  SAMPLE_CATEGORIES,
  SAMPLE_SHOPS,
  SAMPLE_PRODUCTS,
} from "@/modules/marketplace/sample-data";

describe("Marketplace Sample Data Integrity", () => {
  it("provides valid categories with unique slugs", () => {
    expect(SAMPLE_CATEGORIES.length).toBeGreaterThan(0);
    const slugs = SAMPLE_CATEGORIES.map((c) => c.slug);
    const uniqueSlugs = new Set(slugs);
    expect(uniqueSlugs.size).toBe(slugs.length);
  });

  it("provides valid shops with unique slugs and required metadata", () => {
    expect(SAMPLE_SHOPS.length).toBeGreaterThan(0);
    const slugs = SAMPLE_SHOPS.map((s) => s.slug);
    const uniqueSlugs = new Set(slugs);
    expect(uniqueSlugs.size).toBe(slugs.length);

    SAMPLE_SHOPS.forEach((shop) => {
      expect(shop.name).toBeTruthy();
      expect(shop.address).toBeTruthy();
      expect(shop.city).toBeTruthy();
      expect(shop.region).toBeTruthy();
      expect(shop.description).toBeTruthy();
      expect(typeof shop.verified).toBe("boolean");
      expect(shop.imageUrl).toBeTruthy();
      const assetPath = path.join(process.cwd(), "public", shop.imageUrl);
      expect(fs.existsSync(assetPath)).toBe(true);
    });
  });

  it("provides products with positive retail prices linked to existing shops", () => {
    expect(SAMPLE_PRODUCTS.length).toBeGreaterThan(0);
    const shopSlugs = new Set(SAMPLE_SHOPS.map((s) => s.slug));

    SAMPLE_PRODUCTS.forEach((product) => {
      expect(product.name).toBeTruthy();
      expect(product.retailPrice).toBeGreaterThan(0);
      expect(shopSlugs.has(product.shopSlug)).toBe(true);
      expect(product.imageUrl).toBeTruthy();
      const assetPath = path.join(process.cwd(), "public", product.imageUrl);
      expect(fs.existsSync(assetPath)).toBe(true);
      if (product.professionalPrice !== undefined) {
        expect(product.professionalPrice).toBeGreaterThan(0);
        expect(product.professionalPrice).toBeLessThan(product.retailPrice);
      }
    });
  });
});

