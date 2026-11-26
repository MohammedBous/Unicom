import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "Shopping Cart & Order Request",
  description: "Review your selected items and submit order requests directly to local independent shops.",
};

export default function CartPage() {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50/50">
      <Header />

      <main className="flex-1 py-10">
        <div className="container-page">
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">
              Shopping Cart & Order Requests
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Review your items. Orders with multiple shops will be automatically partitioned per vendor so each artisan can fulfill your request.
            </p>
          </div>

          <CartView />
        </div>
      </main>

      <Footer />
    </div>
  );
}

