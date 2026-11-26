"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  Menu,
  X,
  ShoppingBag,
  ShoppingCart,
  User as UserIcon,
  LogOut,
  ShieldCheck,
  Store,
  LayoutDashboard,
  ClipboardList,
} from "lucide-react";
import { useCart } from "@/components/cart/CartContext";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Shops", href: "/shops" },
] as const;

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const { itemCount } = useCart();
  const isAuthenticated = status === "authenticated" && !!session?.user;

  const handleSignOut = async () => {
    setMobileMenuOpen(false);
    await signOut({ callbackUrl: "/" });
  };

  const isShopOwner = session?.user?.roles?.includes("SHOP_OWNER");
  const isAdmin = session?.user?.roles?.includes("ADMIN");
  const isRoleShopOwnerOrAdmin = isShopOwner || isAdmin;

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur-md">
      <nav
        className="container-page flex h-16 items-center justify-between"
        aria-label="Main navigation"
      >
        {/* ── Brand ──────────────────────────────────────────── */}
        <Link
          href="/"
          className="flex items-center gap-2.5 font-bold text-brand-950 hover:text-brand-800 transition-colors"
          aria-label="LocalMarket — home"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-900 text-white shadow-sm ring-1 ring-brand-950/20">
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-extrabold tracking-tight text-brand-950">LocalMarket</span>
            <span className="text-[10px] font-medium tracking-wide uppercase text-brand-700 -mt-1">Community Commerce</span>
          </div>
        </Link>

        {/* ── Desktop nav ────────────────────────────────────── */}
        <div className="hidden items-center gap-8 md:flex">
          <ul className="flex items-center gap-1.5" role="list">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(link.href);

              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-all ${
                      isActive
                        ? "bg-brand-50 text-brand-950 font-semibold shadow-2xs ring-1 ring-brand-200"
                        : "text-gray-700 hover:bg-brand-50/60 hover:text-brand-900"
                    }`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3">
            {/* ── Shopping Cart Icon ─────────────────────── */}
            <Link
              href="/cart"
              className="relative flex items-center justify-center rounded-xl border border-gray-200 bg-white p-2.5 text-gray-700 shadow-2xs transition-colors hover:border-brand-300 hover:bg-brand-50/50 hover:text-brand-900"
              aria-label={`Shopping cart with ${itemCount} items`}
            >
              <ShoppingCart className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-900 text-[11px] font-bold text-white shadow-xs">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                {/* Orders link */}
                <Link
                  href="/orders"
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    pathname === "/orders"
                      ? "border-brand-800 bg-brand-900 text-white"
                      : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50 hover:text-brand-950"
                  }`}
                >
                  <ClipboardList className="h-3.5 w-3.5" />
                  My Orders
                </Link>

                {/* Dashboard link for shop owners & admins */}
                {(isShopOwner || isAdmin) && (
                  <Link
                    href="/dashboard"
                    className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      pathname?.startsWith("/dashboard")
                        ? "border-brand-800 bg-brand-900 text-white"
                        : "border-brand-200 bg-brand-50/80 text-brand-950 hover:bg-brand-100"
                    }`}
                  >
                    <LayoutDashboard className="h-3.5 w-3.5 text-brand-800" />
                    Dashboard
                  </Link>
                )}

                {/* Admin portal link */}
                {isAdmin && (
                  <Link
                    href="/admin"
                    className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      pathname?.startsWith("/admin")
                        ? "border-purple-800 bg-purple-900 text-white"
                        : "border-purple-200 bg-purple-50 text-purple-900 hover:bg-purple-100"
                    }`}
                  >
                    Admin
                  </Link>
                )}

                {/* Ordinary customer shop registration CTA */}
                {!isShopOwner && !isAdmin && (
                  <Link
                    href="/shops/register"
                    className="flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50/60 px-3 py-1.5 text-xs font-semibold text-brand-950 hover:bg-brand-100 transition-colors"
                  >
                    <Store className="h-3.5 w-3.5 text-brand-800" />
                    Sell on LocalMarket
                  </Link>
                )}

                <Link
                  href="/protected-test"
                  className="flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50/70 px-3 py-1.5 text-xs font-medium text-brand-950 transition-colors hover:bg-brand-100"
                  aria-label="User account details"
                >
                  <UserIcon className="h-3.5 w-3.5 text-brand-800" />
                  <span className="max-w-[110px] truncate font-semibold">
                    {session.user.name || session.user.email}
                  </span>
                  {isRoleShopOwnerOrAdmin && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-brand-800 px-2 py-0.5 text-[10px] font-bold text-white shadow-2xs">
                      <ShieldCheck className="h-2.5 w-2.5" />
                      PRO
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900"
                >
                  <LogOut className="h-3.5 w-3.5 text-gray-500" />
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                <Link
                  href="/shops/register"
                  className="rounded-lg px-3 py-2 text-xs font-semibold text-brand-900 hover:bg-brand-50"
                >
                  Sell with Us
                </Link>
                <Link
                  href="/register"
                  className="rounded-lg px-3.5 py-2 text-sm font-medium text-brand-950 transition-colors hover:bg-brand-50 hover:text-brand-900"
                >
                  Register
                </Link>
                <Link
                  href="/sign-in"
                  className="rounded-xl bg-brand-900 px-4.5 py-2 text-sm font-semibold text-white shadow-xs transition-all hover:bg-brand-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>

        {/* ── Mobile menu toggle ─────────────────────────────── */}
        <button
          type="button"
          className="rounded-xl p-2 text-brand-950 hover:bg-brand-50 md:hidden"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-menu"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
        >
          {mobileMenuOpen ? (
            <X className="h-6 w-6" aria-hidden="true" />
          ) : (
            <Menu className="h-6 w-6" aria-hidden="true" />
          )}
        </button>
      </nav>

      {/* ── Mobile menu panel ──────────────────────────────────── */}
      {mobileMenuOpen && (
        <div
          id="mobile-menu"
          className="border-t border-gray-200 bg-white md:hidden shadow-lg"
        >
          <div className="container-page py-4">
            <ul className="flex flex-col gap-1.5" role="list">
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname?.startsWith(link.href);

                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={`block rounded-lg px-3.5 py-2.5 text-base font-medium transition-colors ${
                        isActive
                          ? "bg-brand-50 text-brand-950 font-semibold ring-1 ring-brand-200"
                          : "text-gray-700 hover:bg-brand-50/50 hover:text-brand-950"
                      }`}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 border-t border-gray-200 pt-4">
              {/* Mobile cart link */}
              <Link
                href="/cart"
                className="mb-3 flex items-center justify-between rounded-xl border border-gray-200 bg-white p-3 font-semibold text-brand-950 shadow-2xs hover:bg-brand-50"
                onClick={() => setMobileMenuOpen(false)}
              >
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5 text-brand-900" />
                  <span>Shopping Cart</span>
                </div>
                <span className="rounded-full bg-brand-900 px-2 py-0.5 text-xs text-white">
                  {itemCount}
                </span>
              </Link>

              {isAuthenticated ? (
                <div className="space-y-3">
                  <div className="rounded-xl bg-brand-50 p-3 text-sm font-medium text-brand-950 border border-brand-100">
                    <span className="text-xs text-brand-700 block">Signed in as</span>
                    <span className="font-bold text-brand-950 block truncate">
                      {session.user.name || session.user.email}
                    </span>
                    {isRoleShopOwnerOrAdmin && (
                      <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-brand-900 px-2.5 py-0.5 text-xs font-semibold text-white">
                        <ShieldCheck className="h-3 w-3" />
                        Verified Business Account
                      </span>
                    )}
                  </div>

                  <Link
                    href="/orders"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-100"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <ClipboardList className="h-4 w-4" />
                    My Orders
                  </Link>

                  {(isShopOwner || isAdmin) && (
                    <Link
                      href="/dashboard"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-base font-semibold text-brand-900 hover:bg-brand-50"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Vendor Dashboard
                    </Link>
                  )}

                  {isAdmin && (
                    <Link
                      href="/admin"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-base font-semibold text-purple-900 hover:bg-purple-50"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Admin Console
                    </Link>
                  )}

                  {!isShopOwner && !isAdmin && (
                    <Link
                      href="/shops/register"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-base font-semibold text-brand-900 hover:bg-brand-50"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Store className="h-4 w-4" />
                      Register Your Shop
                    </Link>
                  )}

                  <Link
                    href="/protected-test"
                    className="block rounded-lg px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-100"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Account Info
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="block w-full rounded-xl bg-red-50 px-4 py-2.5 text-left text-base font-medium text-red-700 hover:bg-red-100 transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  <Link
                    href="/shops/register"
                    className="block w-full rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-center text-base font-semibold text-brand-950 hover:bg-brand-100"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sell on LocalMarket
                  </Link>
                  <Link
                    href="/sign-in"
                    className="block w-full rounded-xl bg-brand-900 px-4 py-2.5 text-center text-base font-semibold text-white hover:bg-brand-950 shadow-xs"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="block w-full rounded-xl border border-brand-200 bg-white px-4 py-2.5 text-center text-base font-semibold text-brand-950 hover:bg-brand-50"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Create Account
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
