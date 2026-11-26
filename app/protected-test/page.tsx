import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/session";
import { logoutAction } from "@/modules/auth/actions";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ShieldCheck, UserCheck, Key, LogOut } from "lucide-react";

export const metadata: Metadata = {
  title: "Protected Area (Test)",
  description: "Protected route demonstrating session authentication and authorization checks.",
};

export default async function ProtectedTestPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in?callbackUrl=/protected-test");
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-brand-50/30 via-white to-white">
      <Header />
      <main className="flex-1 py-12">
        <div className="container-page max-w-3xl">
          <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-brand-100 p-2.5 text-brand-900">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Protected Test Route
                </h1>
                <p className="text-sm text-gray-600">
                  Authenticated session verified on the server
                </p>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
                <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-gray-700">
                  <UserCheck className="h-4 w-4 text-brand-900" />
                  Authenticated User Session
                </h2>
                <dl className="mt-4 grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-medium text-gray-500">User ID</dt>
                    <dd className="font-mono text-sm text-gray-900">{user.id}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-gray-500">Email Address</dt>
                    <dd className="text-sm text-gray-900">{user.email}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-gray-500">Display Name</dt>
                    <dd className="text-sm text-gray-900">
                      {user.name || "None specified"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-gray-500">Account Status</dt>
                    <dd className="text-sm font-semibold text-green-700">
                      {user.status}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-medium text-gray-500">Assigned Roles</dt>
                    <dd className="mt-1 flex flex-wrap gap-1.5">
                      {user.roles.map((role) => (
                        <span
                          key={role}
                          className="inline-flex items-center rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-medium text-brand-800"
                        >
                          {role}
                        </span>
                      ))}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
                <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-gray-700">
                  <Key className="h-4 w-4 text-brand-900" />
                  Security Verification Checklist
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    Session managed via secure HttpOnly cookie
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    Passwords hashed via Argon2id (never exposed)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    Client-submitted roles rejected at registration
                  </li>
                </ul>
              </div>

              <form action={logoutAction} className="pt-4">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

