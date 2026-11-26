import { describe, it, expect, vi } from "vitest";
import { createOrderRequestAction } from "@/modules/orders/actions";
import { Role } from "@prisma/client";

vi.mock("@/lib/db", () => ({
  db: {
    product: {
      findMany: vi.fn().mockRejectedValue(new Error("DB offline")),
    },
    order: {
      create: vi.fn().mockImplementation(async ({ data }) => ({
        id: "ord_db_123",
        orderNumber: data.orderNumber,
        total: data.total,
      })),
    },
  },
}));

vi.mock("@/modules/auth/session", () => ({
  requireUser: vi.fn(),
}));

describe("Order Workflow: Multi-Vendor Splitting and Price Security", () => {
  it("splits a multi-vendor cart into separate vendor orders", async () => {
    const { requireUser } = await import("@/modules/auth/session");
    (requireUser as any).mockResolvedValueOnce({
      id: "cust_1",
      roles: [Role.CUSTOMER],
    });

    // prod-1 is from shop-1 (Oakwood Artisan Bakery)
    // prod-3 is from shop-2 (Val-de-Loire Organic Orchards)
    const multiVendorPayload = {
      items: [
        { productId: "prod-1", quantity: 2 }, // 5.50 * 2 = 11.00
        { productId: "prod-3", quantity: 3 }, // 3.90 * 3 = 11.70
      ],
      deliveryAddress: {
        fullName: "Pierre Martin",
        street: "24 Rue de la Paix",
        city: "Paris",
        postalCode: "75002",
        country: "FR",
        phone: "+33698765432",
      },
    };

    const res = await createOrderRequestAction(multiVendorPayload);
    expect(res.ok).toBe(true);
    expect(res.data?.orders.length).toBe(2);

    const bakeryOrder = res.data?.orders.find((o) =>
      o.shopName.includes("Oakwood"),
    );
    const orchardsOrder = res.data?.orders.find((o) =>
      o.shopName.includes("Val-de-Loire"),
    );

    expect(bakeryOrder).toBeDefined();
    expect(orchardsOrder).toBeDefined();

    // Verify server-side calculated totals:
    expect(bakeryOrder?.total).toBe(11.0);
    expect(orchardsOrder?.total).toBe(11.7);
  });

  it("applies B2B professional pricing when buyer is a verified shop owner", async () => {
    const { requireUser } = await import("@/modules/auth/session");
    (requireUser as any).mockResolvedValueOnce({
      id: "owner_buyer_1",
      roles: [Role.CUSTOMER, Role.SHOP_OWNER],
    });

    // prod-1 retail is 5.50, but professionalPrice is 3.20
    const b2bPayload = {
      items: [{ productId: "prod-1", quantity: 10 }],
      deliveryAddress: {
        fullName: "Pro Merchant",
        street: "1 Place du Marché",
        city: "Lyon",
        postalCode: "69002",
        country: "FR",
        phone: "+33478000000",
      },
    };

    const res = await createOrderRequestAction(b2bPayload);
    expect(res.ok).toBe(true);
    const order = res.data?.orders[0];
    expect(order).toBeDefined();

    // 10 * 3.20 = 32.00 (wholesale price)
    expect(order?.total).toBe(32.0);
  });
});

