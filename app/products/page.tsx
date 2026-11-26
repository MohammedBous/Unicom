import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { SearchBar } from "@/components/marketplace/SearchBar";
import { ProductFilterControls } from "@/components/marketplace/ProductFilterControls";
import { SAMPLE_PRODUCTS, SAMPLE_CATEGORIES } from "@/modules/marketplace/sample-data";
import { getCurrentUser } from "@/modules/auth/session";
import { canViewProfessionalPricing } from "@/modules/marketplace/permissions";
import { PackageSearch, Sparkles, ShieldCheck, Tag } from "lucide-react";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Products Marketplace",
  description:
    "Explore local products, compare retail prices, and discover goods available in your neighborhood shops.",
};

interface ProductsPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    shop?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const resolvedParams = await searchParams;
  const query = resolvedParams.q?.toLowerCase().trim() || "";
  const categoryFilter = resolvedParams.category?.toLowerCase().trim() || "";
  const shopFilter = resolvedParams.shop?.toLowerCase().trim() || "";

  // Check authentication session on server
  const user = await getCurrentUser();
  const canViewProPrice = canViewProfessionalPricing(user);

  // Filter products based on search query, category, and shop slug
  const filteredProducts = SAMPLE_PRODUCTS.filter((product) => {
    const matchesQuery =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      product.shopName.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query);

    const matchesCategory =
      !categoryFilter ||
      SAMPLE_CATEGORIES.some(
        (cat) =>
          cat.slug === categoryFilter &&
          product.category.toLowerCase().includes(cat.name.toLowerCase().split(" ")[0]),
      );

    const matchesShop = !shopFilter || product.shopSlug === shopFilter;

    return matchesQuery && matchesCategory && matchesShop;
  });

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />
      <main className="flex-1 py-10 sm:py-14 bg-gradient-to-b from-brand-50/30 via-white to-white">
        <div className="container-page">
          {/* Page Heading */}
          <div className="flex flex-col gap-4 border-b border-gray-200 pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-950 border border-brand-200">
                <Tag className="h-3.5 w-3.5 text-brand-700" />
                Local Product Catalog
              </div>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-950 sm:text-4xl">
                Products
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600 sm:text-base">
                Discover items sold by independent shops in your local area. All items show retail prices.
              </p>
            </div>

            {/* B2B pricing notice badge */}
            <div className="rounded-2xl border border-brand-200 bg-white p-4 text-xs text-gray-700 shadow-xs sm:max-w-xs">
              {canViewProPrice ? (
                <div className="flex items-start gap-2 text-brand-950">
                  <ShieldCheck className="h-4 w-4 flex-shrink-0 text-brand-700 mt-0.5" />
                  <div>
                    <span className="font-bold text-brand-950">Professional Pricing Active</span>
                    <p className="mt-0.5 text-gray-600">
                      You are signed in as a verified business. B2B wholesale prices are unlocked.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-2">
                  <Sparkles className="h-4 w-4 flex-shrink-0 text-brand-700 mt-0.5" />
                  <div>
                    <span className="font-bold text-gray-950">Retail Prices Shown</span>
                    <p className="mt-0.5 text-gray-600">
                      Are you a shop owner?{" "}
                      <Link href="/sign-in" className="font-bold text-brand-900 underline hover:text-brand-950">
                        Sign in
                      </Link>{" "}
                      to access B2B professional prices.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-8">
            <SearchBar
              initialQuery={query}
              initialCategory={categoryFilter}
              targetPath="/products"
            />
          </div>

          {/* Category Chips */}
          <div className="mt-6">
            <Suspense fallback={<div className="h-8" />}>
              <ProductFilterControls />
            </Suspense>
          </div>

          {/* Results count & active filter indicators */}
          <div className="mt-8 flex items-center justify-between text-xs text-gray-500">
            <span>
              Showing{" "}
              <strong className="font-semibold text-gray-900">
                {filteredProducts.length}
              </strong>{" "}
              {filteredProducts.length === 1 ? "product" : "products"}
              {query && <span> for &ldquo;{query}&rdquo;</span>}
            </span>
            {(query || categoryFilter || shopFilter) && (
              <Link
                href="/products"
                className="font-bold text-brand-900 hover:text-brand-950 hover:underline"
              >
                Clear all filters
              </Link>
            )}
          </div>

          {/* Product Grid */}
          {filteredProducts.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  canViewProPrice={canViewProPrice}
                />
              ))}
            </div>
          ) : (
            <div className="mt-12 rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-xs">
              <PackageSearch className="mx-auto h-12 w-12 text-brand-800/40" />
              <h2 className="mt-4 text-base font-semibold text-gray-900">
                No products found
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                We couldn&apos;t find any products matching your search criteria. Try a different term or clear filters.
              </p>
              <div className="mt-6">
                <Link
                  href="/products"
                  className="rounded-xl bg-brand-900 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-950"
                >
                  View All Products
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
