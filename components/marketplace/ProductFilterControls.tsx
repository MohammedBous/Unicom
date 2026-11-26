"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SAMPLE_CATEGORIES } from "@/modules/marketplace/sample-data";

export function ProductFilterControls() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category") || "";

  const handleSelectCategory = (slug: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (slug === "" || slug === activeCategory) {
      params.delete("category");
    } else {
      params.set("category", slug);
    }
    const dest = params.toString() ? `/products?${params.toString()}` : "/products";
    router.push(dest);
  };

  return (
    <div className="flex flex-wrap items-center gap-2" role="region" aria-label="Category filters">
      <button
        type="button"
        onClick={() => handleSelectCategory("")}
        className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
          activeCategory === ""
            ? "bg-brand-900 text-white shadow-xs"
            : "bg-white text-gray-700 border border-gray-200 hover:bg-brand-50 hover:text-brand-950 hover:border-brand-300"
        }`}
      >
        All Products
      </button>

      {SAMPLE_CATEGORIES.map((cat) => {
        const isActive = activeCategory === cat.slug;
        return (
          <button
            key={cat.slug}
            type="button"
            onClick={() => handleSelectCategory(cat.slug)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              isActive
                ? "bg-brand-900 text-white shadow-xs"
                : "bg-white text-gray-700 border border-gray-200 hover:bg-brand-50 hover:text-brand-950 hover:border-brand-300"
            }`}
          >
            {cat.name}
          </button>
        );
      })}
    </div>
  );
}
