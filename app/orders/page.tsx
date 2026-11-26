import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/session";
import { getCustomerOrders } from "@/modules/orders/queries";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CustomerOrdersList } from "@/components/orders/CustomerOrdersList";
import { ClipboardList } from "lucide-react";

export const metadata: Metadata = {
  title: "My Order Requests",
  description: "Track status and history of orders placed across local marketplace shops.",
};

export default async function OrdersPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in?callbackUrl=/orders");
  }

  const orders = await getCustomerOrders(user.id);

  return (
    <div className="flex min-h-screen flex-col bg-gray-50/50">
      <Header />

      <main className="flex-1 py-10">
        <div className="container-page max-w-4xl">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-900 mb-3">
              <ClipboardList className="h-3.5 w-3.5" />
              Customer Dashboard
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">
              My Order Requests
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Track fulfillment status, view immutable price snapshots, and manage your local community orders.
            </p>
          </div>

          <CustomerOrdersList initialOrders={orders} />
        </div>
      </main>

      <Footer />
    </div>
  );
}

