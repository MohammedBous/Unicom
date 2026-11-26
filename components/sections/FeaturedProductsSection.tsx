import Link from "next/link";
import { SAMPLE_PRODUCTS } from "@/modules/marketplace/sample-data";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { ArrowRight, Sparkles } from "lucide-react";

interface FeaturedProductsSectionProps {
  canViewProPrice?: boolean;
}

export function FeaturedProductsSection({
  canViewProPrice = false,
}: FeaturedProductsSectionProps) {
  const featuredProducts = SAMPLE_PRODUCTS.filter((p) => p.featured).slice(0, 4);

  return (
    <section className="bg-brand-50/25 py-16 sm:py-20 border-y border-brand-100/60" aria-labelledby="featured-products-heading">
      <div className="container-page">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-950 border border-brand-200">
              <Sparkles className="h-3.5 w-3.5 text-brand-700" />
              Handpicked Daily
            </div>
            <h2
              id="featured-products-heading"
              className="mt-2 text-2xl font-extrabold tracking-tight text-gray-950 sm:text-3xl"
            >
              Featured Products
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Popular items available right now from independent shops in your area.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-900 transition-colors hover:text-brand-950 hover:underline"
          >
            <span>Explore full catalog</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              canViewProPrice={canViewProPrice}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
