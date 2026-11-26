import Link from "next/link";
import { type SampleCategory } from "@/modules/marketplace/sample-data";
import {
  Apple,
  Coffee,
  Croissant,
  Milk,
  Sparkles,
  Wine,
  Package,
} from "lucide-react";

interface CategoryCardProps {
  category: SampleCategory;
}

const ICON_MAP = {
  Apple,
  Coffee,
  Croissant,
  Milk,
  Sparkles,
  Wine,
  Package,
};

export function CategoryCard({ category }: CategoryCardProps) {
  const Icon = ICON_MAP[category.iconName] || Package;

  return (
    <Link
      href={`/products?category=${category.slug}`}
      className="group flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 transition-all duration-200 hover:border-brand-400 hover:bg-brand-50/20 hover:shadow-md"
    >
      <div>
        <div className="mb-3.5 inline-flex rounded-xl bg-brand-50 p-3 text-brand-900 transition-colors group-hover:bg-brand-900 group-hover:text-white shadow-2xs">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="text-base font-bold text-gray-950 group-hover:text-brand-950">
          {category.name}
        </h3>
        <p className="mt-1 text-xs text-gray-600 line-clamp-2">
          {category.description}
        </p>
      </div>
      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
        <span className="font-medium">{category.itemCount} items</span>
        <span className="font-bold text-brand-900 group-hover:translate-x-0.5 transition-transform">
          Browse &rarr;
        </span>
      </div>
    </Link>
  );
}
