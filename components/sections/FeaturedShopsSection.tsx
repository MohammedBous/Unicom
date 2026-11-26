import Link from "next/link";
import { SAMPLE_SHOPS } from "@/modules/marketplace/sample-data";
import { ShopCard } from "@/components/marketplace/ShopCard";
import { ArrowRight, Store } from "lucide-react";

export function FeaturedShopsSection() {
  const featuredShops = SAMPLE_SHOPS.filter((s) => s.featured).slice(0, 3);

  return (
    <section className="py-16 sm:py-20 bg-white" aria-labelledby="featured-shops-heading">
      <div className="container-page">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3.5 py-1 text-xs font-bold text-brand-950 border border-brand-200">
              <Store className="h-3.5 w-3.5 text-brand-700" />
              Verified Local Businesses
            </div>
            <h2
              id="featured-shops-heading"
              className="mt-2 text-2xl font-extrabold tracking-tight text-gray-950 sm:text-3xl"
            >
              Featured Shops
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Meet the passionate local artisans, bakers, growers, and merchants in your community.
            </p>
          </div>
          <Link
            href="/shops"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-900 transition-colors hover:text-brand-950 hover:underline"
          >
            <span>View all shops</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredShops.map((shop) => (
            <ShopCard key={shop.id} shop={shop} />
          ))}
        </div>
      </div>
    </section>
  );
}
