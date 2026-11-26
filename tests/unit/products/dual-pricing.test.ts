import { describe, it, expect, vi } from "vitest";
import { getProducts, getProductBySlug } from "@/modules/products/queries";
import { Role } from "@prisma/client";

// Ensure mock returns sample data
vi.mock("@/lib/db", () => ({
  db: {
    product: {
      findMany: vi.fn().mockRejectedValue(new Error("DB offline")),
      findFirst: vi.fn().mockRejectedValue(new Error("DB offline")),
    },
  },
}));

describe("Dual Pricing Server-Side Protection", () => {
  it("strips professionalPrice when user is anonymous (null/undefined)", async () => {
    const products = await getProducts({}, null);
    expect(products.length).toBeGreaterThan(0);
    for (const p of products) {
      expect(p.professionalPrice).toBeNull();
    }
  });

  it("strips professionalPrice when user is only a CUSTOMER", async () => {
    const customerUser = { id: "cust_1", roles: [Role.CUSTOMER] };
    const products = await getProducts({}, customerUser);
    expect(products.length).toBeGreaterThan(0);
    for (const p of products) {
      expect(p.professionalPrice).toBeNull();
    }
  });

  it("reveals professionalPrice when user has Role.SHOP_OWNER", async () => {
    const shopOwnerUser = { id: "owner_1", roles: [Role.CUSTOMER, Role.SHOP_OWNER] };
    const products = await getProducts({}, shopOwnerUser);
    expect(products.length).toBeGreaterThan(0);

    const proProduct = products.find((p) => p.slug === "stone-ground-sourdough-loaf");
    expect(proProduct).toBeDefined();
    expect(proProduct?.professionalPrice).toBe(3.2);
  });

  it("reveals professionalPrice when user has Role.ADMIN", async () => {
    const adminUser = { id: "admin_1", roles: [Role.ADMIN] };
    const p = await getProductBySlug("stone-ground-sourdough-loaf", adminUser);
    expect(p).toBeDefined();
    expect(p?.professionalPrice).toBe(3.2);
  });
});

