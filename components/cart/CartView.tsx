"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCart } from "./CartContext";
import { createOrderRequestAction } from "@/modules/orders/actions";
import { formatPrice } from "@/lib/utils";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Store,
  AlertCircle,
  Loader2,
  ArrowRight,
  PackageCheck,
} from "lucide-react";

export function CartView() {
  const router = useRouter();
  const { data: session } = useSession();
  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    subtotal,
    itemCount,
    isProEligible,
    itemsByShop,
  } = useCart();

  const [deliveryAddress, setDeliveryAddress] = useState({
    fullName: session?.user?.name || "",
    street: "",
    city: "",
    postalCode: "",
    country: "FR",
    phone: "",
  });

  const [customerNotes, setCustomerNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [createdOrders, setCreatedOrders] = useState<
    { orderId: string; orderNumber: string; shopName: string; total: number }[] | null
  >(null);

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setDeliveryAddress((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});

    if (!session?.user) {
      router.push("/sign-in?callbackUrl=/cart");
      return;
    }

    if (items.length === 0) {
      setErrorMessage("Your cart is empty.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await createOrderRequestAction({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        deliveryAddress,
        customerNotes: customerNotes || undefined,
      });

      if (!res.ok) {
        setErrorMessage(res.error || "Failed to submit order request.");
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        setIsSubmitting(false);
        return;
      }

      setCreatedOrders(res.data?.orders || []);
      clearCart();
      setIsSubmitting(false);
    } catch {
      setErrorMessage("An unexpected error occurred while placing your order.");
      setIsSubmitting(false);
    }
  };

  if (createdOrders) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-brand-200 bg-brand-50/50 p-8 text-center shadow-xs">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-900 text-white shadow-md">
          <PackageCheck className="h-8 w-8" />
        </div>
        <h2 className="mt-5 text-2xl font-bold tracking-tight text-brand-950">
          Order Requests Received!
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-gray-700">
          Thank you for supporting local independent commerce. Your order requests have been routed to each vendor shop.
        </p>

        {/* Display created orders per shop */}
        <div className="mt-6 space-y-3 text-left">
          {createdOrders.map((ord) => (
            <div
              key={ord.orderId}
              className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-2xs"
            >
              <div>
                <span className="text-xs font-mono font-bold text-brand-900">
                  {ord.orderNumber}
                </span>
                <div className="text-sm font-semibold text-gray-900 flex items-center gap-1.5 mt-0.5">
                  <Store className="h-3.5 w-3.5 text-brand-800" />
                  {ord.shopName}
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs text-gray-500 block">Total</span>
                <span className="text-sm font-bold text-gray-900">
                  {formatPrice(Math.round(ord.total * 100))}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-brand-950"
          >
            <span>View Order History</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center shadow-2xs">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-900 mb-4">
          <ShoppingCart className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-gray-950">Your order request cart is empty</h2>
        <p className="mt-2 max-w-sm text-sm text-gray-500">
          Explore products from independent bakeries, farms, and artisan shops across your community.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-brand-950"
        >
          <span>Browse Products</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* ── Cart Items List (Grouped by Vendor Shop) ─────────────── */}
      <div className="space-y-6 lg:col-span-7">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-brand-950">
            Selected Items ({itemCount})
          </h2>
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-gray-500 hover:text-red-700"
          >
            Clear Cart
          </button>
        </div>

        {itemsByShop.map((group) => (
          <div
            key={group.shopId}
            className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xs"
          >
            {/* Shop Header banner */}
            <div className="flex items-center justify-between border-b border-gray-100 bg-brand-50/50 px-5 py-3">
              <div className="flex items-center gap-2 font-bold text-brand-950 text-sm">
                <Store className="h-4 w-4 text-brand-900" />
                <span>Vendor: {group.shopName}</span>
              </div>
              <span className="text-xs font-medium text-brand-800">
                Subtotal: {formatPrice(Math.round(group.shopSubtotal * 100))}
              </span>
            </div>

            {/* Shop Items */}
            <ul className="divide-y divide-gray-100">
              {group.items.map((item) => {
                const effectivePrice =
                  isProEligible && item.professionalPrice
                    ? item.professionalPrice
                    : item.retailPrice;

                return (
                  <li key={item.productId} className="flex items-center gap-4 p-5">
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.productSlug}`}
                        className="text-sm font-bold text-gray-950 hover:text-brand-900 truncate block"
                      >
                        {item.productName}
                      </Link>
                      <div className="mt-1 flex items-center gap-2 text-xs">
                        <span className="font-semibold text-gray-900">
                          {formatPrice(Math.round(effectivePrice * 100))}
                        </span>
                        {item.unit && (
                          <span className="text-gray-500">/ {item.unit}</span>
                        )}
                        {isProEligible && item.professionalPrice && (
                          <span className="rounded-sm bg-brand-900 px-1.5 py-0.2 text-[9px] font-bold text-white">
                            B2B Wholesale
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quantity Selector */}
                    <div className="flex items-center rounded-lg border border-gray-300 p-0.5">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="p-1 text-gray-500 hover:text-gray-900"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold text-gray-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="p-1 text-gray-500 hover:text-gray-900"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    {/* Subtotal */}
                    <div className="w-20 text-right text-sm font-bold text-brand-950">
                      {formatPrice(Math.round(effectivePrice * item.quantity * 100))}
                    </div>

                    {/* Delete item */}
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="p-1.5 text-gray-400 hover:text-red-600"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        {/* Multi-Vendor Cart Note */}
        {itemsByShop.length > 1 && (
          <div className="rounded-xl border border-brand-200 bg-brand-50/40 p-4 text-xs text-brand-900">
            <span className="font-bold">Multi-Vendor Cart Split:</span> Your cart contains products from {itemsByShop.length} distinct shops. When you submit this order, {itemsByShop.length} individual shop orders will be generated so each merchant can manage and prepare your items directly.
          </div>
        )}
      </div>

      {/* ── Order Submission Form ──────────────────────────────── */}
      <div className="lg:col-span-5">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs sticky top-24">
          <h3 className="text-base font-bold text-brand-950 border-b border-gray-100 pb-3">
            Delivery & Order Request
          </h3>

          {errorMessage && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmitOrder} className="mt-4 space-y-4">
            <div>
              <label htmlFor="fullName" className="block text-xs font-semibold text-gray-700">
                Full Name *
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                value={deliveryAddress.fullName}
                onChange={handleAddressChange}
                placeholder="Jane Doe"
                className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800"
              />
              {fieldErrors["deliveryAddress.fullName"] && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors["deliveryAddress.fullName"][0]}</p>
              )}
            </div>

            <div>
              <label htmlFor="street" className="block text-xs font-semibold text-gray-700">
                Delivery / Contact Street Address *
              </label>
              <input
                id="street"
                name="street"
                type="text"
                required
                value={deliveryAddress.street}
                onChange={handleAddressChange}
                placeholder="12 Rue de Rivoli"
                className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="city" className="block text-xs font-semibold text-gray-700">
                  City *
                </label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  required
                  value={deliveryAddress.city}
                  onChange={handleAddressChange}
                  placeholder="Paris"
                  className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800"
                />
              </div>

              <div>
                <label htmlFor="postalCode" className="block text-xs font-semibold text-gray-700">
                  Postal Code *
                </label>
                <input
                  id="postalCode"
                  name="postalCode"
                  type="text"
                  required
                  value={deliveryAddress.postalCode}
                  onChange={handleAddressChange}
                  placeholder="75001"
                  className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800"
                />
              </div>
            </div>

            <div>
              <label htmlFor="phone" className="block text-xs font-semibold text-gray-700">
                Contact Phone *
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                value={deliveryAddress.phone}
                onChange={handleAddressChange}
                placeholder="+33 6 12 34 56 78"
                className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800"
              />
            </div>

            <div>
              <label htmlFor="customerNotes" className="block text-xs font-semibold text-gray-700">
                Special Delivery Notes (Optional)
              </label>
              <textarea
                id="customerNotes"
                name="customerNotes"
                rows={2}
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                placeholder="Preferred delivery slot, gate code, or pickup instructions..."
                className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800"
              />
            </div>

            {/* Price summary */}
            <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({itemCount} items)</span>
                <span className="font-semibold text-gray-900">{formatPrice(Math.round(subtotal * 100))}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Direct vendor handling</span>
                <span className="font-semibold text-gray-900">Included</span>
              </div>
              <div className="flex justify-between border-t border-gray-100 pt-2 text-base font-black text-brand-950">
                <span>Total Estimated</span>
                <span>{formatPrice(Math.round(subtotal * 100))}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-900 py-3 text-sm font-semibold text-white shadow-xs hover:bg-brand-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Placing Order Request…
                </>
              ) : (
                <>
                  <PackageCheck className="h-4 w-4" />
                  Submit Order Request ({itemsByShop.length} {itemsByShop.length === 1 ? "Shop" : "Shops"})
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
