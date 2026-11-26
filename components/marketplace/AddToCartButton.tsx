"use client";

import { useState } from "react";
import { useCart, CartItem } from "@/components/cart/CartContext";
import { ShoppingCart, Check, Plus, Minus } from "lucide-react";

interface AddToCartButtonProps {
  product: Omit<CartItem, "quantity">;
  inStock?: boolean;
}

export function AddToCartButton({ product, inStock = true }: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    if (!inStock) return;
    addItem(product, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      {/* Quantity Selector */}
      <div className="flex items-center rounded-xl border border-gray-300 bg-white p-1 shadow-2xs">
        <button
          type="button"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          disabled={!inStock || quantity <= 1}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-40"
          aria-label="Decrease quantity"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-12 text-center text-sm font-bold text-gray-900">
          {quantity}
        </span>
        <button
          type="button"
          onClick={() => setQuantity((q) => Math.min(100, q + 1))}
          disabled={!inStock}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-40"
          aria-label="Increase quantity"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Add Button */}
      <button
        type="button"
        onClick={handleAdd}
        disabled={!inStock}
        className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-xs transition-all ${
          justAdded
            ? "bg-green-700"
            : inStock
              ? "bg-brand-900 hover:bg-brand-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800"
              : "cursor-not-allowed bg-gray-400"
        }`}
      >
        {justAdded ? (
          <>
            <Check className="h-4 w-4" />
            Added to Order Request!
          </>
        ) : (
          <>
            <ShoppingCart className="h-4 w-4" />
            {inStock ? "Add to Order Request" : "Out of Stock"}
          </>
        )}
      </button>
    </div>
  );
}

