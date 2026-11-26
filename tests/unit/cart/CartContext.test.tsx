import { describe, it, expect, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { CartProvider, useCart } from "@/components/cart/CartContext";
import React from "react";

vi.mock("next-auth/react", () => ({
  useSession: vi.fn().mockReturnValue({
    data: {
      user: {
        id: "user_test",
        roles: ["CUSTOMER"],
      },
    },
    status: "authenticated",
  }),
}));

describe("CartContext State Management", () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <CartProvider>{children}</CartProvider>
  );

  it("initializes with an empty cart", () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    expect(result.current.items).toEqual([]);
    expect(result.current.itemCount).toBe(0);
    expect(result.current.subtotal).toBe(0);
  });

  it("adds items and increments quantities properly", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addItem(
        {
          productId: "prod_test_1",
          productName: "Organic Sourdough",
          productSlug: "organic-sourdough",
          shopId: "shop_1",
          shopName: "Bakery A",
          shopSlug: "bakery-a",
          retailPrice: 5.0,
          professionalPrice: 3.5,
        },
        2,
      );
    });

    expect(result.current.items.length).toBe(1);
    expect(result.current.itemCount).toBe(2);
    // As regular customer, retailPrice 5.0 * 2 = 10.0
    expect(result.current.subtotal).toBe(10.0);

    // Adding same item increases quantity
    act(() => {
      result.current.addItem({
        productId: "prod_test_1",
        productName: "Organic Sourdough",
        productSlug: "organic-sourdough",
        shopId: "shop_1",
        shopName: "Bakery A",
        shopSlug: "bakery-a",
        retailPrice: 5.0,
      });
    });

    expect(result.current.itemCount).toBe(3);
    expect(result.current.subtotal).toBe(15.0);
  });

  it("correctly groups items by vendor shop (multi-vendor partition)", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.clearCart();
      result.current.addItem({
        productId: "prod_1",
        productName: "Baguette",
        productSlug: "baguette",
        shopId: "shop_bakery",
        shopName: "Bakery",
        shopSlug: "bakery",
        retailPrice: 2.0,
      });
      result.current.addItem({
        productId: "prod_2",
        productName: "Apples",
        productSlug: "apples",
        shopId: "shop_farm",
        shopName: "Orchard",
        shopSlug: "orchard",
        retailPrice: 4.0,
      });
    });

    expect(result.current.itemsByShop.length).toBe(2);
    const bakeryGroup = result.current.itemsByShop.find((g) => g.shopId === "shop_bakery");
    const farmGroup = result.current.itemsByShop.find((g) => g.shopId === "shop_farm");

    expect(bakeryGroup?.shopSubtotal).toBe(2.0);
    expect(farmGroup?.shopSubtotal).toBe(4.0);
  });
});

