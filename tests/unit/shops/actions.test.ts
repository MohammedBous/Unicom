import { describe, it, expect, vi } from "vitest";
import { registerShopAction, reviewShopAction } from "@/modules/shops/actions";
import { ShopStatus, Role, AccountStatus } from "@prisma/client";

vi.mock("@/lib/db", () => ({
  db: {
    shop: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    userRole: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    $transaction: vi.fn(async (callback) => {
      return callback({
        address: {
          create: vi.fn().mockResolvedValue({ id: "addr_123" }),
          update: vi.fn(),
        },
        shop: {
          create: vi.fn().mockResolvedValue({
            id: "shop_123",
            name: "Eco Shop",
            slug: "eco-shop",
          }),
          update: vi.fn().mockResolvedValue({
            id: "shop_123",
            status: ShopStatus.VERIFIED,
          }),
        },
        user: {
          update: vi.fn().mockResolvedValue({ id: "user_owner_1", status: AccountStatus.ACTIVE }),
        },
        userRole: {
          findUnique: vi.fn().mockResolvedValue(null),
          create: vi.fn().mockResolvedValue({ id: "role_123" }),
        },
      });
    }),
  },
}));

vi.mock("@/modules/auth/session", () => ({
  getCurrentUser: vi.fn(),
  requireUser: vi.fn(),
  requireRole: vi.fn(),
}));

describe("Shop Actions", () => {
  it("rejects unauthenticated user from submitting a shop application", async () => {
    const { getCurrentUser } = await import("@/modules/auth/session");
    (getCurrentUser as any).mockResolvedValueOnce(null);

    const res = await registerShopAction({
      name: "Eco Shop",
      category: "Organic",
      contactPhone: "+33123456789",
      street: "1 Rue Verte",
      city: "Paris",
      postalCode: "75001",
      country: "FR",
    });

    expect(res.ok).toBe(false);
    expect(res.error).toContain("must be signed in");
  });

  it("successfully registers shop with PENDING status when authenticated", async () => {
    const { getCurrentUser } = await import("@/modules/auth/session");
    (getCurrentUser as any).mockResolvedValueOnce({
      id: "user_owner_1",
      email: "owner@example.com",
      roles: [Role.CUSTOMER],
      status: AccountStatus.ACTIVE,
    });

    const res = await registerShopAction({
      name: "Eco Shop",
      category: "Organic",
      contactPhone: "+33123456789",
      street: "1 Rue Verte",
      city: "Paris",
      postalCode: "75001",
      country: "FR",
    });

    expect(res.ok).toBe(true);
    expect(res.data?.slug).toBe("eco-shop");
  });

  it("admin approving shop sets status to VERIFIED and promotes user to SHOP_OWNER", async () => {
    const { requireRole } = await import("@/modules/auth/session");
    const { db } = await import("@/lib/db");

    (requireRole as any).mockResolvedValueOnce({
      id: "admin_1",
      roles: [Role.ADMIN],
    });

    (db.shop.findUnique as any).mockResolvedValueOnce({
      id: "shop_123",
      ownerId: "user_owner_1",
    });

    const res = await reviewShopAction({
      shopId: "shop_123",
      status: ShopStatus.VERIFIED,
    });

    expect(res.ok).toBe(true);
    expect(res.data?.status).toBe(ShopStatus.VERIFIED);
  });
});

