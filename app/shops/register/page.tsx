import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/session";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { RegisterShopForm } from "@/components/shops/RegisterShopForm";
import { Store, Check } from "lucide-react";

export const metadata: Metadata = {
  title: "Register Your Shop",
  description:
    "Join the LocalMarket merchant collective. Publish products, set retail & B2B wholesale prices, and connect with local buyers.",
};

export default async function RegisterShopPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in?callbackUrl=/shops/register");
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50/50">
      <Header />

      <main className="flex-1 py-12">
        <div className="container-page max-w-3xl">
          {/* Header */}
          <div className="mb-8 text-center sm:text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-900 mb-3">
              <Store className="h-3.5 w-3.5" />
              Merchant Onboarding
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">
              Register Your Local Storefront
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Create a digital storefront on LocalMarket. Expand your reach to neighborhood customers and other independent business owners.
            </p>

            {/* Merchant Benefits Callout */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3 rounded-2xl border border-brand-200 bg-brand-50/50 p-4 text-left">
              <div className="flex items-start gap-2">
                <Check className="h-4 w-4 text-brand-900 shrink-0 mt-0.5" />
                <span className="text-xs text-gray-700">Dedicated storefront URL</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="h-4 w-4 text-brand-900 shrink-0 mt-0.5" />
                <span className="text-xs text-gray-700">Dual B2C & B2B pricing</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="h-4 w-4 text-brand-900 shrink-0 mt-0.5" />
                <span className="text-xs text-gray-700">Direct order request management</span>
              </div>
            </div>
          </div>

          <RegisterShopForm />
        </div>
      </main>

      <Footer />
    </div>
  );
}
