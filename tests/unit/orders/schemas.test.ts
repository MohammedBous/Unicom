import { describe, it, expect } from "vitest";
import { createOrderRequestSchema, updateOrderStatusSchema } from "@/modules/orders/schemas";
import { OrderStatus } from "@prisma/client";

describe("Order Schemas", () => {
  it("validates a proper order creation payload", () => {
    const valid = {
      items: [
        { productId: "prod-1", quantity: 2 },
        { productId: "prod-3", quantity: 1 },
      ],
      deliveryAddress: {
        fullName: "Jean Dupont",
        street: "15 Rue de Paris",
        city: "Paris",
        postalCode: "75001",
        country: "FR",
        phone: "+33612345678",
      },
      customerNotes: "Please leave on porch if unavailable.",
    };

    const res = createOrderRequestSchema.safeParse(valid);
    expect(res.success).toBe(true);
  });

  it("fails if cart is empty or quantity is zero/negative", () => {
    const emptyCart = {
      items: [],
      deliveryAddress: {
        fullName: "Jean Dupont",
        street: "15 Rue de Paris",
        city: "Paris",
        postalCode: "75001",
        country: "FR",
        phone: "+33612345678",
      },
    };
    expect(createOrderRequestSchema.safeParse(emptyCart).success).toBe(false);

    const zeroQuantity = {
      items: [{ productId: "prod-1", quantity: 0 }],
      deliveryAddress: {
        fullName: "Jean Dupont",
        street: "15 Rue de Paris",
        city: "Paris",
        postalCode: "75001",
        country: "FR",
        phone: "+33612345678",
      },
    };
    expect(createOrderRequestSchema.safeParse(zeroQuantity).success).toBe(false);
  });

  it("validates update order status schema", () => {
    const valid = {
      orderId: "ord_123",
      status: OrderStatus.ACCEPTED,
      shopNotes: "Preparation started",
    };
    expect(updateOrderStatusSchema.safeParse(valid).success).toBe(true);
  });
});

