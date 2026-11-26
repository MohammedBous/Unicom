import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ShopCard } from "@/components/marketplace/ShopCard";
import { SearchBar } from "@/components/marketplace/SearchBar";
import { SAMPLE_SHOPS } from "@/modules/marketplace/sample-data";
import { Store, ShieldCheck, Building2, PlusCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Local Shops Directory",
  description:
    "Discover verified independent shops, bakeries, orchards, and dairies in your region.",
};

interface ShopsPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
  }>;
}

export default async function ShopsPage({ searchParams }: ShopsPageProps) {
  const resolvedParams = await searchParams;
  const query = resolvedParams.q?.toLowerCase().trim() || "";
  const categoryFilter = resolvedParams.category?.toLowerCase().trim() || "";

  // Filter shops by search query & category
  const filteredShops = SAMPLE_SHOPS.filter((shop) => {
    const matchesQuery =
      !query ||
      shop.name.toLowerCase().includes(query) ||
      shop.description.toLowerCase().includes(query) ||
      shop.city.toLowerCase().includes(query) ||
      shop.region.toLowerCase().includes(query) ||
      shop.category.toLowerCase().includes(query);

    const matchesCategory =
      !categoryFilter ||
      shop.category.toLowerCase().includes(categoryFilter);

    return matchesQuery && matchesCategory;
  });

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />
      <main className="flex-1 py-10 sm:py-14 bg-gradient-to-b from-brand-50/30 via-white to-white">
        <div className="container-page">
          {/* Header Banner */}
          <div className="flex flex-col gap-4 border-b border-gray-200 pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3.5 py-1 text-xs font-bold text-brand-950 border border-brand-200">
                <Store className="h-3.5 w-3.5 text-brand-700" />
                Verified Merchant Community
              </div>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-950 sm:text-4xl">
                Local Shops
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600 sm:text-base">
                Explore independent businesses operating in your area. Every verified merchant is vetted for quality and authentic local provenance.
              </p>
            </div>

            {/* Shop Owner CTA card */}
            <div className="rounded-2xl border border-brand-200 bg-white p-4.5 text-xs text-gray-700 shadow-xs sm:max-w-xs">
              <div className="flex items-start gap-2.5">
                <Building2 className="h-4 w-4 flex-shrink-0 text-brand-800 mt-0.5" />
                <div>
                  <span className="font-bold text-gray-950">Own a Local Shop?</span>
                  <p className="mt-1 text-gray-600">
                    Connect with local buyers and buy stock at wholesale prices from peer shops.
                  </p>
                  <Link
                    href="/register"
                    className="mt-2.5 inline-flex items-center gap-1 font-bold text-brand-900 hover:text-brand-950 hover:underline"
                  >
                    <PlusCircle className="h-3.5 w-3.5 text-brand-700" />
                    Register Your Business
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Search bar */}
          <div className="mt-8">
            <SearchBar
              initialQuery={query}
              placeholder="Search shops by name, city, or specialty..."
              targetPath="/shops"
              showCategorySelect={false}
            />
          </div>

          {/* Results count & status */}
          <div className="mt-8 flex items-center justify-between text-xs text-gray-500">
            <span>
              Showing{" "}
              <strong className="font-semibold text-gray-900">
                {filteredShops.length}
              </strong>{" "}
              {filteredShops.length === 1 ? "shop" : "shops"}
              {query && <span> matching &ldquo;{query}&rdquo;</span>}
            </span>
            {query && (
              <Link
                href="/shops"
                className="font-bold text-brand-900 hover:text-brand-950 hover:underline"
              >
                Clear search
              </Link>
            )}
          </div>

          {/* Shops Grid */}
          {filteredShops.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredShops.map((shop) => (
                <ShopCard key={shop.id} shop={shop} />
              ))}
            </div>
          ) : (
            <div className="mt-12 rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-xs">
              <Store className="mx-auto h-12 w-12 text-brand-800/40" />
              <h2 className="mt-4 text-base font-semibold text-gray-900">
                No shops found
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                We couldn&apos;t find any shops matching your search. Try searching by city or shop name.
              </p>
              <div className="mt-6">
                <Link
                  href="/shops"
                  className="rounded-xl bg-brand-900 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-950"
                >
                  View All Shops
                </Link>
              </div>
            </div>
          )}

          {/* Bottom Information Callout — Dark Green and White Theme */}
          <div className="mt-16 rounded-2xl bg-brand-950 p-8 sm:p-10 text-white shadow-md border border-brand-900">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-300">
                <ShieldCheck className="h-4 w-4 text-brand-400" />
                Shop Verification Standards
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
                Why Shop Verification Matters
              </h2>
              <p className="mt-3 text-sm text-gray-200 leading-relaxed sm:text-base">
                Every business on LocalMarket must provide commercial registration details and physical store location proof. Verification protects buyers from fraudulent listings and unlocks B2B wholesale exchange between merchants.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
