"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { SAMPLE_CATEGORIES } from "@/modules/marketplace/sample-data";

interface SearchBarProps {
  initialQuery?: string;
  initialCategory?: string;
  placeholder?: string;
  showCategorySelect?: boolean;
  targetPath?: "/products" | "/shops";
}

export function SearchBar({
  initialQuery = "",
  initialCategory = "",
  placeholder = "Search local products, sourdough, organic produce...",
  showCategorySelect = true,
  targetPath = "/products",
}: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (category) params.set("category", category);
    const destination = params.toString()
      ? `${targetPath}?${params.toString()}`
      : targetPath;
    router.push(destination);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-3xl flex-col gap-2 rounded-2xl border border-gray-200 bg-white p-2 shadow-md transition-shadow focus-within:border-brand-700 focus-within:ring-2 focus-within:ring-brand-700/20 sm:flex-row sm:items-center sm:gap-3"
      role="search"
      aria-label="Marketplace product and shop search"
    >
      {/* Search Input */}
      <div className="relative flex flex-1 items-center">
        <Search
          className="pointer-events-none absolute left-3.5 h-5 w-5 text-brand-700"
          aria-hidden="true"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border-0 py-3 pl-11 pr-4 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-hidden focus:ring-0 sm:text-base"
          aria-label="Search keywords"
        />
      </div>

      {/* Category Dropdown */}
      {showCategorySelect && (
        <div className="relative flex items-center border-t border-gray-100 sm:border-l sm:border-t-0 sm:pl-3">
          <SlidersHorizontal
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-brand-700 sm:left-6"
            aria-hidden="true"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border-0 bg-transparent py-3 pl-9 pr-8 text-sm font-medium text-gray-700 focus:outline-hidden focus:ring-0 sm:w-auto"
            aria-label="Filter by category"
          >
            <option value="">All Categories</option>
            {SAMPLE_CATEGORIES.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        className="inline-flex items-center justify-center rounded-xl bg-brand-900 px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-brand-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800"
      >
        Search
      </button>
    </form>
  );
}
