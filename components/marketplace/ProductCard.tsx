import Link from "next/link";
import Image from "next/image";
import { type SampleProduct } from "@/modules/marketplace/sample-data";
import { Store, CheckCircle, Package } from "lucide-react";

type ProductCardItem = Omit<SampleProduct, "imageUrl" | "shopAddress" | "latitude" | "longitude"> & {
  imageUrl?: string;
  images?: string[];
  shopAddress?: string;
  latitude?: number;
  longitude?: number;
};

interface ProductCardProps {
  product: ProductCardItem;
  canViewProPrice?: boolean;
}

export function ProductCard({
  product,
  canViewProPrice = false,
}: ProductCardProps) {
  const formattedRetailPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EUR",
  }).format(product.retailPrice);

  const formattedProPrice =
    product.professionalPrice !== undefined
      ? new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "EUR",
        }).format(product.professionalPrice)
      : null;

  const imageSrc = product.imageUrl || product.images?.[0] || "";

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-all duration-200 hover:border-brand-300 hover:shadow-md">
      {/* ── Product Photo ───────────────────────────────────────── */}
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-square w-full overflow-hidden bg-gradient-to-br from-brand-50 via-white to-gray-50"
      >
        {imageSrc ? (
          <>
            <Image
              src={imageSrc}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/30 to-transparent" />
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
            <div className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-brand-100 transition-transform duration-200 group-hover:scale-110">
              <Package className="h-8 w-8 text-brand-900" aria-hidden="true" />
            </div>
            <span className="mt-2 text-xs font-semibold text-brand-800">
              {product.category}
            </span>
          </div>
        )}

        {/* Stock status indicator */}
        <div className="absolute left-3 top-3">
          {product.inStock ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-900 shadow-2xs ring-1 ring-brand-200 backdrop-blur-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
              In Stock
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-medium text-gray-600 shadow-2xs ring-1 ring-gray-200 backdrop-blur-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
              Out of Stock
            </span>
          )}
        </div>

        {/* Origin pill */}
        <div className="absolute right-3 top-3">
          <span className="rounded-md bg-brand-950/80 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-xs">
            {product.origin}
          </span>
        </div>
      </Link>

      {/* ── Body ──────────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col p-5">
        {/* Shop reference */}
        <Link
          href={`/shops/${product.shopSlug}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-800 hover:text-brand-950 transition-colors"
        >
          <Store className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="truncate">{product.shopName}</span>
        </Link>

        {/* Product title */}
        <h3 className="mt-2 text-base font-semibold leading-snug text-gray-950 group-hover:text-brand-900 transition-colors">
          <Link href={`/products/${product.slug}`} className="hover:underline">
            {product.name}
          </Link>
        </h3>

        {/* Description snippet */}
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-600">
          {product.description}
        </p>

        {/* Pricing Area */}
        <div className="mt-auto pt-4">
          <div className="flex items-baseline justify-between border-t border-gray-100 pt-3">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Retail Price
              </span>
              <span className="text-lg font-extrabold text-gray-950">
                {formattedRetailPrice}
              </span>
              <span className="ml-1 text-xs text-gray-500">/ {product.unit}</span>
            </div>

            {/* B2B Professional Price — Rendered ONLY for authorized sessions */}
            {canViewProPrice && formattedProPrice && (
              <div className="text-right">
                <span className="inline-flex items-center gap-1 rounded-sm bg-brand-900 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-2xs">
                  <CheckCircle className="h-2.5 w-2.5" />
                  B2B Pro Price
                </span>
                <span className="block text-base font-extrabold text-brand-900">
                  {formattedProPrice}
                </span>
              </div>
            )}
          </div>

          {!canViewProPrice && (
            <div className="mt-2 text-[11px] text-gray-600">
              <span className="font-semibold text-brand-900">B2B Pro pricing:</span>{" "}
              Available for verified shop owners
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
