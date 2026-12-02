import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/session";
import { getShops } from "@/modules/shops/queries";
import { getAllOrdersAdmin } from "@/modules/orders/queries";
import {
  getAllUsersAdmin,
  getAllProductsAdmin,
  getAllCategoriesAdmin,
} from "@/modules/admin/queries";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AdminDashboardView } from "@/components/admin/AdminDashboardView";
import { Role } from "@prisma/client";

export const metadata: Metadata = {
  title: "Administration Console",
  description: "Unicom governance, merchant login & shop approvals, and platform monitoring.",
};

export default async function AdminPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in?callbackUrl=/admin");
  }

  // Authorization check: must have ADMIN role
  if (!user.roles.includes(Role.ADMIN)) {
    redirect("/protected-test");
  }

  const [shops, orders, users, products, categories] = await Promise.all([
    getShops({ limit: 100 }),
    getAllOrdersAdmin(),
    getAllUsersAdmin(),
    getAllProductsAdmin(),
    getAllCategoriesAdmin(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-gray-50/50">
      <Header />

      <main className="flex-1 py-10">
        <div className="container-page">
          <AdminDashboardView
            currentAdminId={user.id}
            initialShops={shops}
            initialOrders={orders}
            initialUsers={users}
            initialProducts={products}
            initialCategories={categories}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
