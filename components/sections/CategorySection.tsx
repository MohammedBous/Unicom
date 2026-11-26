import { SAMPLE_CATEGORIES } from "@/modules/marketplace/sample-data";
import { CategoryCard } from "@/components/marketplace/CategoryCard";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function CategorySection() {
  return (
    <section className="py-16 sm:py-20 bg-white" aria-labelledby="categories-heading">
      <div className="container-page">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-900">
              Explore Local Specialties
            </span>
            <h2
              id="categories-heading"
              className="mt-1 text-2xl font-extrabold tracking-tight text-gray-950 sm:text-3xl"
            >
              Browse by Category
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              From fresh farm harvests to artisanal bakes, discover what local makers have to offer.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-900 transition-colors hover:text-brand-950 hover:underline"
          >
            <span>View all products</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SAMPLE_CATEGORIES.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </div>
    </section>
  );
}
