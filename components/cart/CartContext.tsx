"use client";

import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from "react";
import { useSession } from "next-auth/react";
import { canViewProfessionalPricing, UserSessionContext } from "@/modules/marketplace/permissions";

export interface CartItem {
  productId: string;
  productName: string;
  productSlug: string;
  shopId: string;
  shopName: string;
  shopSlug: string;
  retailPrice: number;
  professionalPrice?: number | null;
  quantity: number;
  image?: string;
  unit?: string;
}

interface CartContextType {
  items: CartItem[];
  addItem: (product: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  isProEligible: boolean;
  itemsByShop: { shopId: string; shopName: string; items: CartItem[]; shopSubtotal: number }[];
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "localmarket_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const isProEligible = useMemo(() => {
    return canViewProfessionalPricing(session?.user as UserSessionContext);
  }, [session]);

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch {
      // Ignore localStorage errors
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Sync to localStorage
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      } catch {
        // Ignore storage errors
      }
    }
  }, [items, isLoaded]);

  const addItem = (product: Omit<CartItem, "quantity">, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product.productId);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.productId
            ? { ...i, quantity: Math.min(100, i.quantity + quantity) }
            : i,
        );
      }
      return [...prev, { ...product, quantity }];
    });
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId ? { ...i, quantity: Math.min(100, quantity) } : i,
      ),
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const itemCount = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  const getItemEffectivePrice = useCallback(
    (item: CartItem) => {
      if (isProEligible && item.professionalPrice) {
        return item.professionalPrice;
      }
      return item.retailPrice;
    },
    [isProEligible],
  );

  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => {
      const price = getItemEffectivePrice(item);
      return sum + price * item.quantity;
    }, 0);
  }, [items, getItemEffectivePrice]);

  const itemsByShop = useMemo(() => {
    const shopMap = new Map<string, { shopName: string; items: CartItem[] }>();

    for (const item of items) {
      if (!shopMap.has(item.shopId)) {
        shopMap.set(item.shopId, { shopName: item.shopName, items: [] });
      }
      shopMap.get(item.shopId)!.items.push(item);
    }

    return Array.from(shopMap.entries()).map(([shopId, data]) => {
      const shopSubtotal = data.items.reduce(
        (acc, it) => acc + getItemEffectivePrice(it) * it.quantity,
        0,
      );
      return {
        shopId,
        shopName: data.shopName,
        items: data.items,
        shopSubtotal: Math.round(shopSubtotal * 100) / 100,
      };
    });
  }, [items, getItemEffectivePrice]);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        itemCount,
        subtotal: Math.round(subtotal * 100) / 100,
        isProEligible,
        itemsByShop,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
