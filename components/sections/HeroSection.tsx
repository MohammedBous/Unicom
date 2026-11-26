import Link from "next/link";
import { SearchBar } from "@/components/marketplace/SearchBar";
import { ShoppingBag, ShieldCheck, MapPin, Store } from "lucide-react";

/**
 * Landing page hero section — Server Component.
 * Styled in dark green and white with prominent community marketplace focus.
 */
export function HeroSection() {
  return (
    <section
      className="relative overflow-hidden bg-gradient-to-b from-brand-50/70 via-white to-white py-16 sm:py-24"
      aria-labelledby="hero-heading"
    >
      <div className="container-page text-center">
        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/95 px-4 py-1.5 text-xs font-semibold text-brand-950 shadow-xs">
          <span className="h-2 w-2 rounded-full bg-brand-600 animate-pulse" aria-hidden="true" />
          <span>Local Commerce, Reimagined &middot; B2C &amp; B2B Marketplace</span>
        </div>

        <h1
          id="hero-heading"
          className="text-4xl font-extrabold tracking-tight text-gray-950 sm:text-5xl lg:text-6xl"
        >
          Discover what&apos;s available{" "}
          <span className="text-brand-900 underline decoration-brand-300 decoration-wavy decoration-from-font">
            in your local shops
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-gray-600 sm:text-lg">
          LocalMarket connects independent shops in your community so everyday customers can discover
          fresh local goods, while verified shop owners can access{" "}
          <strong className="font-semibold text-brand-950">professional wholesale prices</strong>.
        </p>

        {/* Integrated Search Bar */}
        <div className="mt-10">
          <SearchBar />
        </div>

        {/* Navigation CTAs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800"
          >
            <ShoppingBag className="h-4 w-4" />
            Browse Products
          </Link>
          <Link
            href="/shops"
            className="inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-white px-6 py-3 text-sm font-semibold text-brand-950 shadow-xs transition-colors hover:border-brand-400 hover:bg-brand-50/50"
          >
            <Store className="h-4 w-4 text-brand-800" />
            Explore Shops
          </Link>
        </div>

        {/* Trust indicators */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs text-gray-600">
          <span className="inline-flex items-center gap-1.5 font-medium text-brand-900">
            <ShieldCheck className="h-4 w-4 text-brand-700" />
            Verified local businesses only
          </span>
          <span className="hidden sm:inline text-brand-300">&middot;</span>
          <span className="inline-flex items-center gap-1.5 font-medium text-brand-900">
            <MapPin className="h-4 w-4 text-brand-700" />
            Geographic proximity filtering
          </span>
          <span className="hidden sm:inline text-brand-300">&middot;</span>
          <span className="font-medium text-brand-900">Dual pricing: Retail &amp; Professional B2B</span>
        </div>
      </div>
    </section>
  );
}
