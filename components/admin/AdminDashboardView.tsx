"use client";

import { useState } from "react";
import Link from "next/link";
import { ShopDTO } from "@/modules/shops/types";
import { OrderDTO } from "@/modules/orders/types";
import { reviewShopAction } from "@/modules/shops/actions";
import { formatPrice } from "@/lib/utils";
import { ShopStatus } from "@prisma/client";
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MapPin,
  ExternalLink,
} from "lucide-react";

interface AdminDashboardViewProps {
  initialShops: ShopDTO[];
  initialOrders: OrderDTO[];
}

export function AdminDashboardView({
  initialShops,
  initialOrders,
}: AdminDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<"shops" | "orders" | "metrics">("shops");
  const [shops, setShops] = useState<ShopDTO[]>(initialShops);
  const [orders] = useState<OrderDTO[]>(initialOrders);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const pendingShops = shops.filter((s) => s.status === ShopStatus.PENDING);
  const verifiedShops = shops.filter((s) => s.status === ShopStatus.VERIFIED);

  const handleReview = async (shopId: string, status: ShopStatus) => {
    setReviewingId(shopId);
    setReviewError(null);

    const res = await reviewShopAction({ shopId, status });

    if (res.ok) {
      setShops((prev) =>
        prev.map((s) => (s.id === shopId ? { ...s, status } : s)),
      );
    } else {
      setReviewError(res.error || "Failed to update shop status.");
    }

    setReviewingId(null);
  };

  return (
    <div className="space-y-8">
      {/* ── Admin Header ─────────────────────────────────────────── */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-900 text-white shadow-md">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-950">
              Platform Administration Console
            </h1>
            <p className="text-xs text-gray-500">
              Review merchant registrations, moderate shops, and monitor platform orders
            </p>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="mt-6 flex border-b border-gray-200 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab("shops")}
            className={`border-b-2 px-4 py-2.5 transition-colors flex items-center gap-1.5 ${
              activeTab === "shops"
                ? "border-purple-900 text-purple-950"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            <span>Merchant Approvals</span>
            {pendingShops.length > 0 && (
              <span className="rounded-full bg-amber-500 px-2 py-0.2 text-[10px] font-bold text-white">
                {pendingShops.length} Pending
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`border-b-2 px-4 py-2.5 transition-colors ${
              activeTab === "orders"
                ? "border-purple-900 text-purple-950"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            All Platform Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("metrics")}
            className={`border-b-2 px-4 py-2.5 transition-colors ${
              activeTab === "metrics"
                ? "border-purple-900 text-purple-950"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            Platform Metrics
          </button>
        </div>
      </div>

      {reviewError && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <span>{reviewError}</span>
        </div>
      )}

      {/* ── Tab: Shops ───────────────────────────────────────────── */}
      {activeTab === "shops" && (
        <div className="space-y-6">
          {/* Pending Reviews */}
          <div className="rounded-2xl border border-gray-200 bg-white shadow-2xs overflow-hidden">
            <div className="border-b border-gray-200 p-5 bg-amber-50/40 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-950">
                  Pending Merchant Applications ({pendingShops.length})
                </h3>
                <p className="text-xs text-gray-500">
                  Review shop details and approve to grant verified status and SHOP_OWNER permissions
                </p>
              </div>
            </div>

            {pendingShops.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-500">
                No pending shop applications at this time. All submissions have been reviewed.
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {pendingShops.map((shop) => (
                  <div
                    key={shop.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-950 text-sm">{shop.name}</span>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          PENDING
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1 max-w-xl">
                        {shop.description || "No description provided."}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-gray-500">
                        {shop.address && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-gray-400" />
                            {shop.address.street}, {shop.address.city}
                          </span>
                        )}
                        <span>Phone: {shop.contactPhone}</span>
                        <span>Email: {shop.contactEmail || "—"}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={reviewingId === shop.id}
                        onClick={() => handleReview(shop.id, ShopStatus.VERIFIED)}
                        className="flex items-center gap-1 rounded-xl bg-brand-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-brand-950 disabled:opacity-60"
                      >
                        {reviewingId === shop.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        Approve & Verify
                      </button>
                      <button
                        type="button"
                        disabled={reviewingId === shop.id}
                        onClick={() => handleReview(shop.id, ShopStatus.REJECTED)}
                        className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Verified Shops */}
          <div className="rounded-2xl border border-gray-200 bg-white shadow-2xs overflow-hidden">
            <div className="border-b border-gray-200 p-5">
              <h3 className="text-sm font-bold text-gray-950">
                Active Verified Shops ({verifiedShops.length})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 font-semibold uppercase">
                  <tr>
                    <th className="p-4">Shop</th>
                    <th className="p-4">Location</th>
                    <th className="p-4">Contact</th>
                    <th className="p-4">Catalog Size</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {verifiedShops.map((shop) => (
                    <tr key={shop.id} className="hover:bg-gray-50">
                      <td className="p-4 font-bold text-gray-950">
                        <Link
                          href={`/shops/${shop.slug}`}
                          className="hover:underline flex items-center gap-1"
                        >
                          {shop.name}
                          <ExternalLink className="h-3 w-3 text-gray-400" />
                        </Link>
                      </td>
                      <td className="p-4 text-gray-600">
                        {shop.address ? `${shop.address.city} (${shop.address.country})` : "—"}
                      </td>
                      <td className="p-4 text-gray-600">{shop.contactPhone}</td>
                      <td className="p-4 font-semibold text-brand-900">
                        {shop.productCount ?? 0} items
                      </td>
                      <td className="p-4">
                        <span className="rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-bold text-green-700">
                          {shop.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleReview(shop.id, ShopStatus.SUSPENDED)}
                          className="rounded-lg border border-gray-200 px-2.5 py-1 text-gray-600 hover:bg-red-50 hover:text-red-700"
                        >
                          Suspend
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab: Orders ──────────────────────────────────────────── */}
      {activeTab === "orders" && (
        <div className="rounded-2xl border border-gray-200 bg-white shadow-2xs overflow-hidden">
          <div className="border-b border-gray-200 p-5">
            <h3 className="text-sm font-bold text-gray-950">All Platform Orders</h3>
            <p className="text-xs text-gray-500">Cross-merchant order monitoring and fulfillment tracking</p>
          </div>
          {orders.length === 0 ? (
            <div className="p-8 text-center text-xs text-gray-500">
              No orders have been placed on the platform yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 font-semibold uppercase">
                  <tr>
                    <th className="p-4">Order #</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Shop</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-gray-50">
                      <td className="p-4 font-mono font-bold text-brand-950">{o.orderNumber}</td>
                      <td className="p-4 text-gray-600">
                        {new Date(o.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4 font-semibold text-gray-900">{o.shopName}</td>
                      <td className="p-4 text-gray-600">{o.buyerName || o.buyerEmail || "Customer"}</td>
                      <td className="p-4 font-bold text-gray-950">
                        {formatPrice(Math.round(o.total * 100))}
                      </td>
                      <td className="p-4">
                        <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-900">
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── Tab: Metrics ─────────────────────────────────────────── */}
      {activeTab === "metrics" && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs">
            <span className="text-xs font-semibold text-gray-500 block">Registered Shops</span>
            <span className="text-3xl font-black text-brand-950 mt-1 block">
              {shops.length}
            </span>
            <span className="text-xs text-brand-800 font-medium">
              {verifiedShops.length} approved &middot; {pendingShops.length} pending
            </span>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs">
            <span className="text-xs font-semibold text-gray-500 block">Platform Orders</span>
            <span className="text-3xl font-black text-purple-900 mt-1 block">
              {orders.length}
            </span>
            <span className="text-xs text-gray-500">Across all vendor storefronts</span>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs">
            <span className="text-xs font-semibold text-gray-500 block">Total Volume Traded</span>
            <span className="text-3xl font-black text-brand-950 mt-1 block">
              {formatPrice(
                Math.round(orders.reduce((sum, o) => sum + o.total, 0) * 100),
              )}
            </span>
            <span className="text-xs text-gray-500">GMV order request value</span>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs">
            <span className="text-xs font-semibold text-gray-500 block">Security Status</span>
            <span className="text-2xl font-black text-green-700 mt-1 flex items-center gap-1.5">
              <CheckCircle2 className="h-6 w-6" />
              Strict Enforced
            </span>
            <span className="text-xs text-gray-500">Argon2id &middot; Dual-Pricing Gated</span>
          </div>
        </div>
      )}
    </div>
  );
}
