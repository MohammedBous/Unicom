"use client";

import { useState } from "react";
import Link from "next/link";
import { OrderDTO } from "@/modules/orders/types";
import { updateOrderStatusAction } from "@/modules/orders/actions";
import { formatPrice } from "@/lib/utils";
import { OrderStatus } from "@prisma/client";
import {
  Package,
  Store,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  MapPin,
  ArrowRight,
} from "lucide-react";

interface CustomerOrdersListProps {
  initialOrders: OrderDTO[];
}

export function CustomerOrdersList({ initialOrders }: CustomerOrdersListProps) {
  const [orders, setOrders] = useState<OrderDTO[]>(initialOrders);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedOrderId((prev) => (prev === id ? null : id));
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!confirm("Are you sure you want to cancel this pending order request?")) {
      return;
    }

    setCancellingId(orderId);
    setCancelError(null);

    const res = await updateOrderStatusAction({
      orderId,
      status: OrderStatus.CANCELLED,
    });

    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: OrderStatus.CANCELLED } : o)),
      );
    } else {
      setCancelError(res.error || "Unable to cancel order.");
    }
    setCancellingId(null);
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case "ACCEPTED":
      case "PROCESSING":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
            <Clock className="h-3.5 w-3.5" />
            In Preparation
          </span>
        );
      case "READY":
      case "COMPLETED":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {status === "READY" ? "Ready for Pickup" : "Completed"}
          </span>
        );
      case "CANCELLED":
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
            <XCircle className="h-3.5 w-3.5" />
            {status === "CANCELLED" ? "Cancelled" : "Declined by Shop"}
          </span>
        );
      case "PENDING":
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
            <Clock className="h-3.5 w-3.5" />
            Pending Shop Review
          </span>
        );
    }
  };

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center shadow-2xs">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-900 mb-4">
          <Package className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-gray-950">No orders placed yet</h2>
        <p className="mt-2 max-w-sm text-sm text-gray-500">
          When you submit order requests to local shops, they will appear here with live preparation statuses.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-brand-950"
        >
          <span>Discover Local Products</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {cancelError && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <span>{cancelError}</span>
        </div>
      )}

      {orders.map((order) => {
        const isExpanded = expandedOrderId === order.id;

        return (
          <div
            key={order.id}
            className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xs transition-all hover:border-gray-300"
          >
            {/* Card Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:flex-nowrap">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-900">
                  <Store className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-gray-950">
                      {order.orderNumber}
                    </span>
                    {getStatusBadge(order.status)}
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-xs text-gray-500">
                    <Link
                      href={`/shops/${order.shopSlug || order.shopId}`}
                      className="font-semibold text-brand-900 hover:underline"
                    >
                      {order.shopName}
                    </Link>
                    <span>&bull;</span>
                    <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 ml-auto sm:ml-0">
                <div className="text-right">
                  <span className="text-[11px] font-medium text-gray-500 block">Total</span>
                  <span className="text-base font-black text-brand-950">
                    {formatPrice(Math.round(order.total * 100))}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => toggleExpand(order.id)}
                  className="rounded-xl border border-gray-200 p-2 text-gray-600 hover:bg-gray-50"
                  aria-expanded={isExpanded}
                  aria-label="Toggle order details"
                >
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Expanded Item Details */}
            {isExpanded && (
              <div className="border-t border-gray-100 bg-gray-50/50 p-5 space-y-4">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                    Ordered Items Snapshot
                  </h4>
                  <ul className="divide-y divide-gray-200/60 rounded-xl border border-gray-200 bg-white">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex items-center justify-between p-3.5 text-xs">
                        <div>
                          <span className="font-bold text-gray-900">{item.productName}</span>
                          <div className="mt-0.5 text-gray-500">
                            Qty: {item.quantity} &times; {formatPrice(Math.round(item.unitPrice * 100))}
                            {item.priceType === "PROFESSIONAL" && (
                              <span className="ml-2 font-semibold text-brand-900">
                                (B2B Wholesale)
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="font-bold text-gray-900">
                          {formatPrice(Math.round(item.subtotal * 100))}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Delivery Snapshot */}
                {order.deliveryAddress && (
                  <div className="rounded-xl border border-gray-200 bg-white p-3.5 text-xs text-gray-600">
                    <span className="font-bold text-gray-900 block mb-1">
                      Delivery Information Snapshot:
                    </span>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-brand-800" />
                      <span>
                        {order.deliveryAddress.fullName} &bull; {order.deliveryAddress.street},{" "}
                        {order.deliveryAddress.city} {order.deliveryAddress.postalCode}
                      </span>
                    </div>
                  </div>
                )}

                {/* Cancellation button if PENDING */}
                {order.status === OrderStatus.PENDING && (
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      disabled={cancellingId === order.id}
                      onClick={() => handleCancelOrder(order.id)}
                      className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors disabled:opacity-60"
                    >
                      {cancellingId === order.id ? "Cancelling..." : "Cancel Order Request"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

