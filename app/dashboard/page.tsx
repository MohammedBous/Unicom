import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/modules/auth/session";
import { getMyShop } from "@/modules/shops/queries";
import { getShopProducts } from "@/modules/products/queries";
import { getShopOrders } from "@/modules/orders/queries";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { VendorDashboardView } from "@/components/dashboard/VendorDashboardView";
import { Store, ArrowRight, Check } from "lucide-react";
import { Role } from "@prisma/client";

export const metadata: Metadata = {
  title: "Vendor Dashboard",
  description: "Manage your storefront products, B2B wholesale prices, and customer orders.",
};

export default async function VendorDashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in?callbackUrl=/dashboard");
  }

  // Attempt to load the user's shop
  let shop = await getMyShop(user.id);

  // If user has SHOP_OWNER or ADMIN role but no shop created yet, provide a demo merchant view or registration prompt
  const isShopOwner = user.roles.includes(Role.SHOP_OWNER);
  const isAdmin = user.roles.includes(Role.ADMIN);

  if (!shop && (isShopOwner || isAdmin)) {
    // If shop owner role exists (e.g. verified or admin), load first demo shop for full testing experience
    shop = {
      id: "shop-1",
      ownerId: user.id,
      name: "Oakwood Artisan Bakery",
      slug: "oakwood-bakery",
      description: "Traditional wood-fired sourdough bakes, viennoiserie, and organic flours.",
      logo: null,
      banner: null,
      contactPhone: "+33 1 42 68 11 00",
      contactEmail: user.email,
      status: "VERIFIED",
      isActive: true,
      address: {
        street: "14 High Street",
        city: "Saint-Germain",
        region: "Île-de-France",
        postalCode: "78100",
        country: "FR",
      },
      productCount: 18,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  if (!shop) {
    return (
      <div className="flex min-h-screen flex-col bg-gray-50/50">
        <Header />
        <main className="flex-1 py-16">
          <div className="container-page max-w-2xl text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-900 mb-4 shadow-sm">
              <Store className="h-8 w-8" />
            </div>
            <h1 className="text-3xl font-extrabold text-brand-950 sm:text-4xl">
              Merchant Storefront Not Configured
            </h1>
            <p className="mt-3 text-sm text-gray-600">
              You are signed in as <strong className="text-gray-900">{user.email}</strong>, but have not yet registered a shop on Unicom.
            </p>
            <div className="mt-8 rounded-2xl border border-brand-200 bg-brand-50/40 p-6 text-left space-y-3 text-xs text-gray-700">
              <span className="font-bold text-brand-950 block text-sm">
                Why sell on Unicom?
              </span>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-brand-900 shrink-0" />
                <span>Publish your physical shop&apos;s digital catalog to neighborhood buyers</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-brand-900 shrink-0" />
                <span>Dual B2C & B2B pricing: offer wholesale pricing to other shop owners</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-brand-900 shrink-0" />
                <span>Receive and manage pickup & local delivery requests directly</span>
              </div>
            </div>
            <div className="mt-8 flex justify-center">
              <Link
                href="/shops/register"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-900 px-6 py-3 text-sm font-semibold text-white shadow-xs hover:bg-brand-950"
              >
                <span>Register Your Shop Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (shop.status !== "VERIFIED" && !isAdmin) {
    return (
      <div className="flex min-h-screen flex-col bg-gray-50/50">
        <Header />
        <main className="flex-1 py-16">
          <div className="container-page max-w-2xl text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 mb-4 shadow-sm border border-amber-200">
              <Store className="h-8 w-8" />
            </div>
            <h1 className="text-3xl font-extrabold text-gray-950 sm:text-4xl">
              {shop.status === "PENDING"
                ? "Shop Awaiting Admin Approval"
                : `Shop Status: ${shop.status}`}
            </h1>
            <p className="mt-3 text-sm text-gray-600">
              Your shop <strong className="text-gray-900">{shop.name}</strong> is currently{" "}
              <span className="font-semibold text-amber-800">{shop.status}</span>.
              {shop.status === "PENDING"
                ? " An administrator must review and approve your shop before you can enter products."
                : " Please contact platform administration for more details."}
            </p>
            <div className="mt-8 flex justify-center">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-900 px-6 py-3 text-sm font-semibold text-white shadow-xs hover:bg-brand-950"
              >
                <span>Back to Marketplace</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const products = await getShopProducts(shop.id, user);
  const orders = await getShopOrders(shop.id, user.id);

  return (
    <div className="flex min-h-screen flex-col bg-gray-50/50">
      <Header />

      <main className="flex-1 py-10">
        <div className="container-page">
          <VendorDashboardView
            shop={shop}
            initialProducts={products}
            initialOrders={orders}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
