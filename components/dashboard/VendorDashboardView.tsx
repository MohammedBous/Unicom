"use client";

import { useState } from "react";
import Link from "next/link";
import { ShopDTO } from "@/modules/shops/types";
import { ProductDTO } from "@/modules/products/types";
import { OrderDTO } from "@/modules/orders/types";
import { createProductAction, toggleProductStatusAction } from "@/modules/products/actions";
import { updateOrderStatusAction } from "@/modules/orders/actions";
import { formatPrice } from "@/lib/utils";
import { ProductStatus, OrderStatus } from "@prisma/client";
import {
  Store,
  Plus,
  AlertCircle,
  Loader2,
  ShieldCheck,
} from "lucide-react";

interface VendorDashboardViewProps {
  shop: ShopDTO;
  initialProducts: ProductDTO[];
  initialOrders: OrderDTO[];
}

export function VendorDashboardView({
  shop,
  initialProducts,
  initialOrders,
}: VendorDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "products" | "orders" | "profile">("overview");
  const [products, setProducts] = useState<ProductDTO[]>(initialProducts);
  const [orders, setOrders] = useState<OrderDTO[]>(initialOrders);

  // Add Product Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSubmittingProduct, setIsSubmittingProduct] = useState(false);
  const [productError, setProductError] = useState<string | null>(null);
  const [newProduct, setNewProduct] = useState({
    name: "",
    category: "Fresh Produce & Organic",
    retailPrice: "",
    professionalPrice: "",
    stockQuantity: "25",
    imageUrl: "",
    description: "",
  });

  // Action status states
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [togglingProductId, setTogglingProductId] = useState<string | null>(null);

  // Statistics
  const activeProductsCount = products.filter((p) => p.status === ProductStatus.ACTIVE).length;
  const pendingOrdersCount = orders.filter((o) => o.status === OrderStatus.PENDING).length;
  const completedOrdersCount = orders.filter((o) => o.status === OrderStatus.COMPLETED).length;
  const totalVolume = orders
    .filter((o) => o.status !== OrderStatus.CANCELLED && o.status !== OrderStatus.REJECTED)
    .reduce((sum, o) => sum + o.total, 0);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setProductError(null);
    setIsSubmittingProduct(true);

    const retailPriceNum = parseFloat(newProduct.retailPrice);
    const proPriceNum = newProduct.professionalPrice ? parseFloat(newProduct.professionalPrice) : null;
    const stockNum = parseInt(newProduct.stockQuantity, 10);

    if (isNaN(retailPriceNum) || retailPriceNum <= 0) {
      setProductError("Please enter a valid retail price.");
      setIsSubmittingProduct(false);
      return;
    }

    try {
      const images = newProduct.imageUrl.trim() ? [newProduct.imageUrl.trim()] : [];

      const res = await createProductAction({
        shopId: shop.id,
        name: newProduct.name,
        category: newProduct.category,
        retailPrice: retailPriceNum,
        professionalPrice: proPriceNum,
        stockQuantity: isNaN(stockNum) ? 0 : stockNum,
        description: newProduct.description,
        images,
        status: ProductStatus.ACTIVE,
      });

      if (!res.ok) {
        setProductError(res.error || "Failed to create product.");
        setIsSubmittingProduct(false);
        return;
      }

      // Add to local state
      const createdItem: ProductDTO = {
        id: res.data?.id || `prod_${Date.now()}`,
        shopId: shop.id,
        shopName: shop.name,
        shopSlug: shop.slug,
        name: newProduct.name,
        slug: res.data?.slug || newProduct.name.toLowerCase().replace(/\s+/g, "-"),
        description: newProduct.description,
        sku: null,
        category: newProduct.category,
        retailPrice: retailPriceNum,
        professionalPrice: proPriceNum,
        stockQuantity: isNaN(stockNum) ? 0 : stockNum,
        inStock: (isNaN(stockNum) ? 0 : stockNum) > 0,
        status: ProductStatus.ACTIVE,
        images,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setProducts((prev) => [createdItem, ...prev]);
      setShowAddModal(false);
      setNewProduct({
        name: "",
        category: "Fresh Produce & Organic",
        retailPrice: "",
        professionalPrice: "",
        stockQuantity: "25",
        imageUrl: "",
        description: "",
      });
      setIsSubmittingProduct(false);
    } catch {
      setProductError("An unexpected error occurred.");
      setIsSubmittingProduct(false);
    }
  };

  const handleToggleStatus = async (productId: string, currentStatus: ProductStatus) => {
    setTogglingProductId(productId);
    const nextStatus =
      currentStatus === ProductStatus.ACTIVE ? ProductStatus.INACTIVE : ProductStatus.ACTIVE;

    const res = await toggleProductStatusAction(productId, nextStatus);
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, status: nextStatus } : p)),
      );
    }
    setTogglingProductId(null);
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    setUpdatingOrderId(orderId);
    const res = await updateOrderStatusAction({ orderId, status });
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
      );
    }
    setUpdatingOrderId(null);
  };

  return (
    <div className="space-y-8">
      {/* ── Shop Header Overview Bar ─────────────────────────────── */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-900 text-white shadow-md">
              <Store className="h-7 w-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-brand-950">{shop.name}</h1>
                {shop.status === "VERIFIED" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-900 ring-1 ring-brand-300">
                    <ShieldCheck className="h-3.5 w-3.5 text-brand-700" />
                    Verified Storefront
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-300">
                    Pending Verification
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Public URL:{" "}
                <Link
                  href={`/shops/${shop.slug}`}
                  target="_blank"
                  className="font-mono text-brand-900 hover:underline"
                >
                  /shops/{shop.slug}
                </Link>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-brand-950"
          >
            <Plus className="h-4 w-4" />
            Add New Product
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex border-b border-gray-200 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`border-b-2 px-4 py-2.5 transition-colors ${
              activeTab === "overview"
                ? "border-brand-900 text-brand-950"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("products")}
            className={`border-b-2 px-4 py-2.5 transition-colors ${
              activeTab === "products"
                ? "border-brand-900 text-brand-950"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            Catalog Products ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`border-b-2 px-4 py-2.5 transition-colors flex items-center gap-1.5 ${
              activeTab === "orders"
                ? "border-brand-900 text-brand-950"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            <span>Orders Received</span>
            {pendingOrdersCount > 0 && (
              <span className="rounded-full bg-amber-500 px-1.5 py-0.2 text-[10px] font-bold text-white">
                {pendingOrdersCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`border-b-2 px-4 py-2.5 transition-colors ${
              activeTab === "profile"
                ? "border-brand-900 text-brand-950"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            Shop Profile
          </button>
        </div>
      </div>

      {/* ── Tab: Overview ────────────────────────────────────────── */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs">
              <span className="text-xs font-medium text-gray-500 block">Total Catalog Items</span>
              <span className="text-2xl font-black text-brand-950 mt-1 block">
                {products.length}
              </span>
              <span className="text-xs text-brand-800 font-medium">
                {activeProductsCount} currently active
              </span>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs">
              <span className="text-xs font-medium text-gray-500 block">Pending Requests</span>
              <span className="text-2xl font-black text-amber-600 mt-1 block">
                {pendingOrdersCount}
              </span>
              <span className="text-xs text-gray-500">Requires merchant review</span>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs">
              <span className="text-xs font-medium text-gray-500 block">Completed Orders</span>
              <span className="text-2xl font-black text-green-700 mt-1 block">
                {completedOrdersCount}
              </span>
              <span className="text-xs text-gray-500">Successfully fulfilled</span>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs">
              <span className="text-xs font-medium text-gray-500 block">Estimated Volume</span>
              <span className="text-2xl font-black text-brand-950 mt-1 block">
                {formatPrice(Math.round(totalVolume * 100))}
              </span>
              <span className="text-xs text-gray-500">Across accepted requests</span>
            </div>
          </div>

          {/* Recent Orders Preview */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs">
            <h3 className="text-base font-bold text-brand-950 mb-4">
              Recent Incoming Order Requests
            </h3>
            {orders.length === 0 ? (
              <p className="text-xs text-gray-500">No customer orders received yet.</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {orders.slice(0, 5).map((ord) => (
                  <div key={ord.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono font-bold text-gray-900">{ord.orderNumber}</span>
                      <span className="ml-2 text-gray-500">
                        {ord.buyerName || ord.buyerEmail || "Customer"}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-gray-950">
                        {formatPrice(Math.round(ord.total * 100))}
                      </span>
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 font-medium text-gray-700">
                        {ord.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Tab: Products ────────────────────────────────────────── */}
      {activeTab === "products" && (
        <div className="rounded-2xl border border-gray-200 bg-white shadow-2xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-200 p-5">
            <div>
              <h3 className="text-base font-bold text-brand-950">Manage Products</h3>
              <p className="text-xs text-gray-500">
                Configure retail prices, optional B2B wholesale prices, stock and status
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-brand-950"
            >
              <Plus className="h-4 w-4" />
              Add Product
            </button>
          </div>

          {products.length === 0 ? (
            <div className="p-10 text-center text-xs text-gray-500">
              No products found in this shop. Click &quot;Add Product&quot; to publish your first catalog item.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50/70 border-b border-gray-200 text-gray-600 font-semibold uppercase">
                  <tr>
                    <th className="p-4">Product Name</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Retail Price (B2C)</th>
                    <th className="p-4">Wholesale Price (B2B)</th>
                    <th className="p-4">Stock</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50/50">
                      <td className="p-4 font-bold text-gray-950">
                        <Link href={`/products/${p.slug}`} className="hover:underline">
                          {p.name}
                        </Link>
                      </td>
                      <td className="p-4 text-gray-600">{p.category}</td>
                      <td className="p-4 font-bold text-gray-900">
                        {formatPrice(Math.round(p.retailPrice * 100))}
                      </td>
                      <td className="p-4 text-brand-900 font-semibold">
                        {p.professionalPrice
                          ? formatPrice(Math.round(p.professionalPrice * 100))
                          : "—"}
                      </td>
                      <td className="p-4">
                        <span className="font-mono text-gray-700">{p.stockQuantity ?? "—"}</span>
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            p.status === ProductStatus.ACTIVE
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          type="button"
                          disabled={togglingProductId === p.id}
                          onClick={() => handleToggleStatus(p.id, p.status)}
                          className="rounded-lg border border-gray-200 px-2.5 py-1 font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
                        >
                          {p.status === ProductStatus.ACTIVE ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── Tab: Orders ────────────────────────────────────────── */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs">
            <h3 className="text-base font-bold text-brand-950">Incoming Customer Orders</h3>
            <p className="text-xs text-gray-500">
              Review order requests, approve fulfillment, and update preparation progress
            </p>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center text-xs text-gray-500">
              No orders have been received yet. Once customers submit order requests from your catalog, they will appear here.
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3">
                  <div>
                    <span className="font-mono text-sm font-bold text-brand-950">
                      {order.orderNumber}
                    </span>
                    <span className="ml-2 text-xs text-gray-500">
                      from {order.buyerName || order.buyerEmail || "Customer"} &bull;{" "}
                      {new Date(order.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-black text-brand-950">
                      Total: {formatPrice(Math.round(order.total * 100))}
                    </span>
                    <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-900 border border-brand-200">
                      {order.status}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div className="text-xs space-y-1">
                  {order.items.map((it) => (
                    <div key={it.id} className="flex justify-between text-gray-700">
                      <span>
                        {it.quantity} &times; {it.productName}{" "}
                        {it.priceType === "PROFESSIONAL" && (
                          <span className="font-semibold text-brand-900">(B2B Wholesale)</span>
                        )}
                      </span>
                      <span className="font-bold">{formatPrice(Math.round(it.subtotal * 100))}</span>
                    </div>
                  ))}
                </div>

                {/* Customer delivery notes */}
                {order.customerNotes && (
                  <div className="rounded-lg bg-gray-50 p-2.5 text-xs text-gray-600">
                    <span className="font-bold">Customer Note:</span> {order.customerNotes}
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 pt-3">
                  {order.status === OrderStatus.PENDING && (
                    <>
                      <button
                        type="button"
                        disabled={updatingOrderId === order.id}
                        onClick={() => handleUpdateOrderStatus(order.id, OrderStatus.ACCEPTED)}
                        className="rounded-xl bg-brand-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-950"
                      >
                        Accept Order
                      </button>
                      <button
                        type="button"
                        disabled={updatingOrderId === order.id}
                        onClick={() => handleUpdateOrderStatus(order.id, OrderStatus.REJECTED)}
                        className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        Decline
                      </button>
                    </>
                  )}
                  {order.status === OrderStatus.ACCEPTED && (
                    <button
                      type="button"
                      disabled={updatingOrderId === order.id}
                      onClick={() => handleUpdateOrderStatus(order.id, OrderStatus.READY)}
                      className="rounded-xl bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      Mark Ready for Pickup/Delivery
                    </button>
                  )}
                  {order.status === OrderStatus.READY && (
                    <button
                      type="button"
                      disabled={updatingOrderId === order.id}
                      onClick={() => handleUpdateOrderStatus(order.id, OrderStatus.COMPLETED)}
                      className="rounded-xl bg-green-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-green-800"
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ── Tab: Profile ────────────────────────────────────────── */}
      {activeTab === "profile" && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs space-y-4">
          <h3 className="text-base font-bold text-brand-950">Shop Information</h3>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
            <div>
              <dt className="text-gray-500 font-medium">Storefront Name</dt>
              <dd className="font-bold text-gray-900 mt-0.5">{shop.name}</dd>
            </div>
            <div>
              <dt className="text-gray-500 font-medium">Verification Status</dt>
              <dd className="font-bold text-brand-900 mt-0.5">{shop.status}</dd>
            </div>
            <div>
              <dt className="text-gray-500 font-medium">Contact Phone</dt>
              <dd className="font-bold text-gray-900 mt-0.5">{shop.contactPhone}</dd>
            </div>
            <div>
              <dt className="text-gray-500 font-medium">Contact Email</dt>
              <dd className="font-bold text-gray-900 mt-0.5">{shop.contactEmail || "—"}</dd>
            </div>
            {shop.address && (
              <div className="sm:col-span-2">
                <dt className="text-gray-500 font-medium">Address</dt>
                <dd className="font-bold text-gray-900 mt-0.5">
                  {shop.address.street}, {shop.address.city} {shop.address.postalCode}
                </dd>
              </div>
            )}
          </dl>
        </div>
      )}

      {/* ── Add Product Modal ────────────────────────────────────── */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-brand-950">Add Product to Storefront</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Publish a new item with retail and optional B2B professional wholesale pricing.
            </p>

            {productError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
                <span>{productError}</span>
              </div>
            )}

            <form onSubmit={handleCreateProduct} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700">Product Name *</label>
                <input
                  type="text"
                  required
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  placeholder="e.g. Pain de Campagne Sourdough"
                  className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-xs focus:border-brand-800 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700">Category *</label>
                <input
                  type="text"
                  required
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  placeholder="e.g. Artisanal Bakery & Pastry"
                  className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-xs focus:border-brand-800 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700">
                    Retail Price (€) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={newProduct.retailPrice}
                    onChange={(e) => setNewProduct({ ...newProduct, retailPrice: e.target.value })}
                    placeholder="4.50"
                    className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-xs focus:border-brand-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700">
                    Wholesale Price (€) <span className="font-normal text-gray-500">(B2B Optional)</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={newProduct.professionalPrice}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, professionalPrice: e.target.value })
                    }
                    placeholder="2.80"
                    className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-xs focus:border-brand-800 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  Stock Quantity *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={newProduct.stockQuantity}
                  onChange={(e) => setNewProduct({ ...newProduct, stockQuantity: e.target.value })}
                  className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-xs focus:border-brand-800 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  Photo URL <span className="font-normal text-gray-500">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={newProduct.imageUrl}
                  onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
                  placeholder="https://... or /images/products/..."
                  className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-xs focus:border-brand-800 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  placeholder="Ingredients, origin, sourdough fermentation details..."
                  className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-xs focus:border-brand-800 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingProduct}
                  className="flex items-center gap-1.5 rounded-xl bg-brand-900 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-950 disabled:opacity-60"
                >
                  {isSubmittingProduct && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Publish Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
