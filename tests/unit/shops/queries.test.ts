import { describe, it, expect, vi } from "vitest";
import { getShops, getShopBySlug } from "@/modules/shops/queries";

vi.mock("@/lib/db", () => ({
  db: {
    shop: {
      findMany: vi.fn().mockRejectedValue(new Error("DB offline")),
      findUnique: vi.fn().mockRejectedValue(new Error("DB offline")),
      findFirst: vi.fn().mockRejectedValue(new Error("DB offline")),
    },
  },
}));

describe("Shop Queries with Resilient Fallback", () => {
  it("returns verified shops list matching search filters", async () => {
    const shops = await getShops({ query: "Bakery" });
    expect(shops.length).toBeGreaterThan(0);
    expect(shops.some((s) => s.name.includes("Bakery"))).toBe(true);
  });

  it("retrieves individual shop by slug", async () => {
    const shop = await getShopBySlug("oakwood-bakery");
    expect(shop).toBeDefined();
    expect(shop?.name).toBe("Oakwood Artisan Bakery");
    expect(shop?.contactPhone).toBeDefined();
  });

  it("returns null for non-existent shop slug", async () => {
    const shop = await getShopBySlug("non-existent-shop-12345");
    expect(shop).toBeNull();
  });
});

