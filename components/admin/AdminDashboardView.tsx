"use client";

import { useState } from "react";
import Link from "next/link";
import { ShopDTO } from "@/modules/shops/types";
import { OrderDTO } from "@/modules/orders/types";
import {
  AdminUserDTO,
  AdminProductDTO,
  AdminCategoryDTO,
} from "@/modules/admin/queries";
import { reviewShopAction } from "@/modules/shops/actions";
import {
  approveUserLoginAction,
  updateUserStatusAdminAction,
  updateProductStatusAdminAction,
  createCategoryAdminAction,
} from "@/modules/admin/actions";
import { formatPrice } from "@/lib/utils";
import { AccountStatus, ProductStatus, ShopStatus } from "@prisma/client";
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MapPin,
  ExternalLink,
  Users,
  Store,
  Package,
  ClipboardList,
  BarChart3,
  Plus,
  UserCheck,
  UserX,
  Tag,
} from "lucide-react";

interface AdminDashboardViewProps {
  currentAdminId: string;
  initialShops: ShopDTO[];
  initialOrders: OrderDTO[];
  initialUsers: AdminUserDTO[];
  initialProducts: AdminProductDTO[];
  initialCategories: AdminCategoryDTO[];
}

type AdminTab = "overview" | "users" | "shops" | "products" | "orders";

export function AdminDashboardView({
  currentAdminId,
  initialShops,
  initialOrders,
  initialUsers,
  initialProducts,
  initialCategories,
}: AdminDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [shops, setShops] = useState<ShopDTO[]>(initialShops);
  const [users, setUsers] = useState<AdminUserDTO[]>(initialUsers);
  const [products, setProducts] = useState<AdminProductDTO[]>(initialProducts);
  const [categories, setCategories] = useState<AdminCategoryDTO[]>(initialCategories);
  const [orders] = useState<OrderDTO[]>(initialOrders);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Category creation state
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [creatingCat, setCreatingCat] = useState(false);

  const pendingUsers = users.filter((u) => u.status === AccountStatus.PENDING_VERIFICATION);
  const pendingShops = shops.filter((s) => s.status === ShopStatus.PENDING);
  const verifiedShops = shops.filter((s) => s.status === ShopStatus.VERIFIED);
  const moderatedShops = shops.filter(
    (s) => s.status === ShopStatus.SUSPENDED || s.status === ShopStatus.REJECTED,
  );
  const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
  const totalPendingCount = pendingUsers.length + pendingShops.length;

  const clearBanners = () => {
    setActionError(null);
    setActionSuccess(null);
  };

  const handleReviewShop = async (shopId: string, status: ShopStatus) => {
    setBusyId(shopId);
    clearBanners();

    const res = await reviewShopAction({ shopId, status });
    if (res.ok) {
      setShops((prev) => prev.map((s) => (s.id === shopId ? { ...s, status } : s)));
      if (status === ShopStatus.VERIFIED) {
        const target = shops.find((s) => s.id === shopId);
        if (target) {
          setUsers((prev) =>
            prev.map((u) =>
              u.id === target.ownerId
                ? {
                    ...u,
                    status: AccountStatus.ACTIVE,
                    roles: u.roles.includes("SHOP_OWNER")
                      ? u.roles
                      : [...u.roles, "SHOP_OWNER"],
                  }
                : u,
            ),
          );
        }
      }
      setActionSuccess(`Shop status updated to ${status}.`);
    } else {
      setActionError(res.error || "Failed to update shop status.");
    }
    setBusyId(null);
  };

  const handleApproveLogin = async (userId: string) => {
    setBusyId(userId);
    clearBanners();

    const res = await approveUserLoginAction(userId);
    if (res.ok) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? {
                ...u,
                status: AccountStatus.ACTIVE,
                roles: u.roles.includes("SHOP_OWNER") ? u.roles : [...u.roles, "SHOP_OWNER"],
              }
            : u,
        ),
      );
      setShops((prev) =>
        prev.map((s) =>
          s.ownerId === userId && s.status === ShopStatus.PENDING
            ? { ...s, status: ShopStatus.VERIFIED }
            : s,
        ),
      );
      setActionSuccess("Shop owner login approved and storefront activated.");
    } else {
      setActionError(res.error || "Failed to approve account.");
    }
    setBusyId(null);
  };

  const handleUserStatus = async (userId: string, status: AccountStatus) => {
    setBusyId(userId);
    clearBanners();

    const res = await updateUserStatusAdminAction({ userId, status });
    if (res.ok) {
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status } : u)));
      setActionSuccess(`User account status set to ${status}.`);
    } else {
      setActionError(res.error || "Failed to update user status.");
    }
    setBusyId(null);
  };

  const handleProductStatus = async (productId: string, status: ProductStatus) => {
    setBusyId(productId);
    clearBanners();

    const res = await updateProductStatusAdminAction({ productId, status });
    if (res.ok) {
      setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, status } : p)));
      setActionSuccess(`Product status updated to ${status}.`);
    } else {
      setActionError(res.error || "Failed to update product status.");
    }
    setBusyId(null);
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setCreatingCat(true);
    clearBanners();

    const res = await createCategoryAdminAction({
      name: newCatName.trim(),
      description: newCatDesc.trim() || undefined,
    });
    if (res.ok && res.data) {
      setCategories((prev) => [
        ...prev,
        {
          id: res.data!.id,
          name: res.data!.name,
          slug: res.data!.slug,
          description: res.data!.description,
          productCount: 0,
        },
      ]);
      setNewCatName("");
      setNewCatDesc("");
      setActionSuccess(`Category "${res.data.name}" created.`);
    } else {
      setActionError(res.error || "Failed to create category.");
    }
    setCreatingCat(false);
  };

  return (
    <div className="space-y-8">
      {/* ── Admin Header ─────────────────────────────────────────── */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-900 text-white shadow-md">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-gray-950">
                Unicom Administration Console
              </h1>
              <p className="text-xs text-gray-500">
                Approve shop owner logins, verify storefronts, manage users, products, categories, and orders
              </p>
            </div>
          </div>

          {totalPendingCount > 0 && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <span>{totalPendingCount} pending approval(s)</span>
            </div>
          )}
        </div>

        {/* Tab Selector */}
        <div className="mt-6 flex flex-wrap gap-1 border-b border-gray-200 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`border-b-2 px-4 py-2.5 transition-colors flex items-center gap-1.5 ${
              activeTab === "overview"
                ? "border-brand-900 text-brand-950"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Overview
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`border-b-2 px-4 py-2.5 transition-colors flex items-center gap-1.5 ${
              activeTab === "users"
                ? "border-brand-900 text-brand-950"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Users &amp; Logins ({users.length})</span>
            {pendingUsers.length > 0 && (
              <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                {pendingUsers.length} Pending
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("shops")}
            className={`border-b-2 px-4 py-2.5 transition-colors flex items-center gap-1.5 ${
              activeTab === "shops"
                ? "border-brand-900 text-brand-950"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            <Store className="h-3.5 w-3.5" />
            <span>Shops ({shops.length})</span>
            {pendingShops.length > 0 && (
              <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                {pendingShops.length} Pending
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("products")}
            className={`border-b-2 px-4 py-2.5 transition-colors flex items-center gap-1.5 ${
              activeTab === "products"
                ? "border-brand-900 text-brand-950"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            Products &amp; Categories ({products.length})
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
            <ClipboardList className="h-3.5 w-3.5" />
            Orders ({orders.length})
          </button>
        </div>
      </div>

      {actionError && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {actionSuccess && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-xs text-green-900">
          <CheckCircle2 className="h-4 w-4 text-green-700 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* ── Tab: Overview ────────────────────────────────────────── */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs">
              <span className="text-xs font-semibold text-gray-500 uppercase">
                Registered Users
              </span>
              <p className="mt-2 text-3xl font-black text-gray-950">{users.length}</p>
              <span className="mt-1 block text-xs text-amber-700 font-medium">
                {pendingUsers.length} awaiting login approval
              </span>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs">
              <span className="text-xs font-semibold text-gray-500 uppercase">
                Verified Shops
              </span>
              <p className="mt-2 text-3xl font-black text-brand-900">{verifiedShops.length}</p>
              <span className="mt-1 block text-xs text-gray-500">
                {pendingShops.length} pending shop review
              </span>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs">
              <span className="text-xs font-semibold text-gray-500 uppercase">
                Platform Products
              </span>
              <p className="mt-2 text-3xl font-black text-gray-950">{products.length}</p>
              <span className="mt-1 block text-xs text-gray-500">
                Across {categories.length} categories
              </span>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs">
              <span className="text-xs font-semibold text-gray-500 uppercase">
                Total Orders
              </span>
              <p className="mt-2 text-3xl font-black text-gray-950">{orders.length}</p>
              <span className="mt-1 block text-xs text-gray-500">
                B2C &amp; B2B transactions
              </span>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs sm:col-span-2">
              <span className="text-xs font-semibold text-gray-500 uppercase">
                Cumulative Marketplace GMV
              </span>
              <p className="mt-2 text-3xl font-black text-brand-900">
                {formatPrice(Math.round(totalRevenue * 100))}
              </p>
              <span className="mt-1 block text-xs text-gray-500">
                Combined value of all orders processed on Unicom
              </span>
            </div>
          </div>

          {/* Quick Pending Logins & Shops */}
          {(pendingUsers.length > 0 || pendingShops.length > 0) && (
            <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-2xs space-y-4">
              <h2 className="text-sm font-bold text-gray-950">
                Action Required: Pending Approvals
              </h2>
              {pendingUsers.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-100 bg-amber-50/40 p-4"
                >
                  <div>
                    <span className="text-sm font-bold text-gray-950">
                      {u.name || u.email}
                    </span>
                    <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                      PENDING LOGIN
                    </span>
                    <p className="text-xs text-gray-600 mt-0.5">
                      {u.email} {u.shopNames.length > 0 ? `• Shop: ${u.shopNames.join(", ")}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => handleApproveLogin(u.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-brand-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-950 disabled:opacity-60"
                    >
                      {busyId === u.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <UserCheck className="h-3.5 w-3.5" />
                      )}
                      Approve Login
                    </button>
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => handleUserStatus(u.id, AccountStatus.SUSPENDED)}
                      className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}

              {pendingShops.map((shop) => (
                <div
                  key={shop.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50/60 p-4"
                >
                  <div>
                    <span className="text-sm font-bold text-gray-950">{shop.name}</span>
                    <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                      PENDING SHOP
                    </span>
                    <p className="text-xs text-gray-600 mt-0.5">
                      {shop.contactEmail || shop.contactPhone}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === shop.id}
                      onClick={() => handleReviewShop(shop.id, ShopStatus.VERIFIED)}
                      className="inline-flex items-center gap-1 rounded-xl bg-brand-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-950 disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verify Shop
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Tab: Users & Logins ──────────────────────────────────── */}
      {activeTab === "users" && (
        <div className="space-y-6">
          {/* Pending Shop Owner Logins */}
          <div className="rounded-2xl border border-gray-200 bg-white shadow-2xs overflow-hidden">
            <div className="border-b border-gray-200 p-5 bg-amber-50/40">
              <h3 className="text-sm font-bold text-gray-950">
                Pending Shop Owner Logins ({pendingUsers.length})
              </h3>
              <p className="text-xs text-gray-500">
                Shop owners who registered must be accepted here before they can sign in and enter products
              </p>
            </div>
            {pendingUsers.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-500">
                No pending account approvals.
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {pendingUsers.map((u) => (
                  <div
                    key={u.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-950 text-sm">
                          {u.name || "Unnamed User"}
                        </span>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                          PENDING APPROVAL
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">{u.email}</p>
                      {u.shopNames.length > 0 && (
                        <p className="text-xs text-brand-900 font-semibold mt-1">
                          Requested Shop: {u.shopNames.join(", ")}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => handleApproveLogin(u.id)}
                        className="inline-flex items-center gap-1 rounded-xl bg-brand-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-950 disabled:opacity-60"
                      >
                        {busyId === u.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <UserCheck className="h-3.5 w-3.5" />
                        )}
                        Accept Login &amp; Activate Shop
                      </button>
                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => handleUserStatus(u.id, AccountStatus.SUSPENDED)}
                        className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        <UserX className="h-3.5 w-3.5" />
                        Deny
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* All Users Table */}
          <div className="rounded-2xl border border-gray-200 bg-white shadow-2xs overflow-hidden">
            <div className="border-b border-gray-200 p-5">
              <h3 className="text-sm font-bold text-gray-950">All Users ({users.length})</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 font-semibold uppercase">
                  <tr>
                    <th className="p-4">User</th>
                    <th className="p-4">Roles</th>
                    <th className="p-4">Shops</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="p-4">
                        <span className="font-bold text-gray-950 block">
                          {u.name || "—"}
                        </span>
                        <span className="text-gray-500">{u.email}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1">
                          {u.roles.map((r) => (
                            <span
                              key={r}
                              className="rounded-md bg-brand-50 border border-brand-200 px-2 py-0.5 text-[10px] font-bold text-brand-900"
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 text-gray-600">
                        {u.shopNames.length > 0 ? u.shopNames.join(", ") : "—"}
                      </td>
                      <td className="p-4">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            u.status === AccountStatus.ACTIVE
                              ? "bg-green-50 text-green-700"
                              : u.status === AccountStatus.PENDING_VERIFICATION
                                ? "bg-amber-100 text-amber-800"
                                : "bg-red-50 text-red-700"
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        {u.status === AccountStatus.PENDING_VERIFICATION && (
                          <button
                            type="button"
                            disabled={busyId === u.id}
                            onClick={() => handleApproveLogin(u.id)}
                            className="rounded-lg bg-brand-900 px-2.5 py-1 font-semibold text-white hover:bg-brand-950"
                          >
                            Approve
                          </button>
                        )}
                        {u.status === AccountStatus.ACTIVE && u.id !== currentAdminId && (
                          <button
                            type="button"
                            disabled={busyId === u.id}
                            onClick={() => handleUserStatus(u.id, AccountStatus.SUSPENDED)}
                            className="rounded-lg border border-gray-200 px-2.5 py-1 text-gray-600 hover:bg-red-50 hover:text-red-700"
                          >
                            Suspend
                          </button>
                        )}
                        {(u.status === AccountStatus.SUSPENDED ||
                          u.status === AccountStatus.DEACTIVATED) && (
                          <button
                            type="button"
                            disabled={busyId === u.id}
                            onClick={() => handleUserStatus(u.id, AccountStatus.ACTIVE)}
                            className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1 font-semibold text-brand-900 hover:bg-brand-100"
                          >
                            Reactivate
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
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
                        disabled={busyId === shop.id}
                        onClick={() => handleReviewShop(shop.id, ShopStatus.VERIFIED)}
                        className="flex items-center gap-1 rounded-xl bg-brand-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-brand-950 disabled:opacity-60"
                      >
                        {busyId === shop.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        Approve &amp; Verify
                      </button>
                      <button
                        type="button"
                        disabled={busyId === shop.id}
                        onClick={() => handleReviewShop(shop.id, ShopStatus.REJECTED)}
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
                          disabled={busyId === shop.id}
                          onClick={() => handleReviewShop(shop.id, ShopStatus.SUSPENDED)}
                          className="rounded-lg border border-gray-200 px-2.5 py-1 text-gray-600 hover:bg-red-50 hover:text-red-700"
                        >
                          Suspend
                        </button>
                      </td>
                    </tr>
                  ))}
                  {verifiedShops.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-gray-500">
                        No verified shops yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Suspended / Rejected Shops */}
          {moderatedShops.length > 0 && (
            <div className="rounded-2xl border border-gray-200 bg-white shadow-2xs overflow-hidden">
              <div className="border-b border-gray-200 p-5">
                <h3 className="text-sm font-bold text-gray-950">
                  Suspended &amp; Rejected Shops ({moderatedShops.length})
                </h3>
              </div>
              <div className="divide-y divide-gray-100">
                {moderatedShops.map((shop) => (
                  <div
                    key={shop.id}
                    className="p-4 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-gray-950">{shop.name}</span>
                      <span className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">
                        {shop.status}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === shop.id}
                      onClick={() => handleReviewShop(shop.id, ShopStatus.VERIFIED)}
                      className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 font-semibold text-brand-900 hover:bg-brand-100"
                    >
                      Reinstate &amp; Verify
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Tab: Products & Categories ───────────────────────────── */}
      {activeTab === "products" && (
        <div className="space-y-6">
          {/* Category Management */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs">
            <h3 className="text-sm font-bold text-gray-950 flex items-center gap-1.5">
              <Tag className="h-4 w-4 text-brand-800" />
              Categories ({categories.length})
            </h3>
            <form onSubmit={handleCreateCategory} className="mt-4 flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="New category name..."
                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-brand-800 focus:outline-none"
                required
              />
              <input
                type="text"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Optional description..."
                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-brand-800 focus:outline-none"
              />
              <button
                type="submit"
                disabled={creatingCat}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-900 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-950 disabled:opacity-60"
              >
                {creatingCat ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                Add Category
              </button>
            </form>

            <div className="mt-4 flex flex-wrap gap-2">
              {categories.map((c) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-950"
                >
                  {c.name}
                  <span className="text-[10px] text-brand-700">({c.productCount})</span>
                </span>
              ))}
              {categories.length === 0 && (
                <span className="text-xs text-gray-500">No database categories created yet.</span>
              )}
            </div>
          </div>

          {/* Products Table */}
          <div className="rounded-2xl border border-gray-200 bg-white shadow-2xs overflow-hidden">
            <div className="border-b border-gray-200 p-5">
              <h3 className="text-sm font-bold text-gray-950">
                All Platform Products ({products.length})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 font-semibold uppercase">
                  <tr>
                    <th className="p-4">Product</th>
                    <th className="p-4">Shop</th>
                    <th className="p-4">Retail</th>
                    <th className="p-4">B2B Pro</th>
                    <th className="p-4">Stock</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="p-4 font-bold text-gray-950">{p.name}</td>
                      <td className="p-4 text-gray-600">{p.shopName}</td>
                      <td className="p-4 font-semibold">{formatPrice(p.retailPrice)}</td>
                      <td className="p-4 text-brand-900">
                        {p.professionalPrice ? formatPrice(p.professionalPrice) : "—"}
                      </td>
                      <td className="p-4 text-gray-600">{p.stockQuantity ?? "—"}</td>
                      <td className="p-4">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            p.status === ProductStatus.ACTIVE
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {p.status === ProductStatus.ACTIVE ? (
                          <button
                            type="button"
                            disabled={busyId === p.id}
                            onClick={() => handleProductStatus(p.id, ProductStatus.INACTIVE)}
                            className="rounded-lg border border-gray-200 px-2.5 py-1 text-gray-600 hover:bg-red-50 hover:text-red-700"
                          >
                            Deactivate
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={busyId === p.id}
                            onClick={() => handleProductStatus(p.id, ProductStatus.ACTIVE)}
                            className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1 font-semibold text-brand-900 hover:bg-brand-100"
                          >
                            Activate
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {products.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-gray-500">
                        No products listed in the database yet.
                      </td>
                    </tr>
                  )}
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
            <h3 className="text-sm font-bold text-gray-950">
              Platform-wide Orders ({orders.length})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 font-semibold uppercase">
                <tr>
                  <th className="p-4">Order #</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Shop</th>
                  <th className="p-4">Pricing</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((order) => {
                  const hasProPrice = order.items.some(
                    (item) => item.priceType === "PROFESSIONAL",
                  );
                  const orderPriceLabel = hasProPrice ? "PROFESSIONAL" : "RETAIL";
                  return (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="p-4 font-bold text-gray-950">{order.orderNumber}</td>
                      <td className="p-4 text-gray-600">
                        {order.buyerName || order.buyerEmail || "Customer"}
                      </td>
                      <td className="p-4 font-semibold text-brand-900">{order.shopName}</td>
                      <td className="p-4">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            hasProPrice
                              ? "bg-brand-50 text-brand-900"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {orderPriceLabel}
                        </span>
                      </td>
                      <td className="p-4 font-bold text-gray-950">
                        {formatPrice(Math.round(order.total * 100))}
                      </td>
                      <td className="p-4 font-semibold text-gray-700">{order.status}</td>
                    </tr>
                  );
                })}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-500">
                      No orders placed yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
