import { describe, it, expect, vi } from "vitest";
import { createProductAction, toggleProductStatusAction } from "@/modules/products/actions";
import { Role, ProductStatus, ShopStatus } from "@prisma/client";

vi.mock("@/lib/db", () => ({
  db: {
    shop: {
      findUnique: vi.fn(),
    },
    product: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    $transaction: vi.fn(async (cb) => {
      return cb({
        category: {
          findUnique: vi.fn().mockResolvedValue({ id: "cat_1" }),
          create: vi.fn(),
        },
        product: {
          create: vi.fn().mockResolvedValue({
            id: "prod_new_1",
            name: "New Loaf",
            slug: "new-loaf",
          }),
        },
      });
    }),
  },
}));

vi.mock("@/modules/auth/session", () => ({
  requireUser: vi.fn(),
}));

describe("Product Actions", () => {
  it("rejects product creation if user does not own the target shop", async () => {
    const { requireUser } = await import("@/modules/auth/session");
    const { db } = await import("@/lib/db");

    (requireUser as any).mockResolvedValueOnce({
      id: "user_impostor",
      roles: [Role.SHOP_OWNER],
    });

    (db.shop.findUnique as any).mockResolvedValueOnce({
      id: "shop_real",
      ownerId: "user_real_owner",
      status: ShopStatus.VERIFIED,
    });

    const res = await createProductAction({
      shopId: "shop_real",
      name: "Stolen Recipe",
      category: "Bakery",
      retailPrice: 10,
      stockQuantity: 5,
      images: [],
      status: ProductStatus.ACTIVE,
    });

    expect(res.ok).toBe(false);
    expect(res.error).toContain("Access denied");
  });

  it("allows product creation when user is the legitimate shop owner", async () => {
    const { requireUser } = await import("@/modules/auth/session");
    const { db } = await import("@/lib/db");

    (requireUser as any).mockResolvedValueOnce({
      id: "user_real_owner",
      roles: [Role.SHOP_OWNER],
    });

    (db.shop.findUnique as any).mockResolvedValueOnce({
      id: "shop_real",
      ownerId: "user_real_owner",
      status: ShopStatus.VERIFIED,
    });

    const res = await createProductAction({
      shopId: "shop_real",
      name: "New Loaf",
      category: "Bakery",
      retailPrice: 4.5,
      stockQuantity: 20,
      images: [],
      status: ProductStatus.ACTIVE,
    });

    expect(res.ok).toBe(true);
    expect(res.data?.id).toBe("prod_new_1");
  });
});

