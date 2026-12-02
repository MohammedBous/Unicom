import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { getProductBySlug } from "@/modules/products/queries";
import { getCurrentUser } from "@/modules/auth/session";
import { AddToCartButton } from "@/components/marketplace/AddToCartButton";
import { formatPrice } from "@/lib/utils";
import {
  Store,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ChevronRight,
  Package,
  Sparkles,
} from "lucide-react";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug, null);

  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: `${product.name} — ${product.shopName}`,
    description:
      product.description ||
      `Buy ${product.name} directly from ${product.shopName} on Unicom.`,
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const user = await getCurrentUser();
  const product = await getProductBySlug(slug, user);

  if (!product) {
    notFound();
  }

  const isProPricingActive = product.professionalPrice !== null && product.professionalPrice !== undefined;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1 py-8">
        <div className="container-page">
          {/* ── Breadcrumbs ────────────────────────────────────── */}
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex items-center gap-2 text-xs font-medium text-gray-500">
              <li>
                <Link href="/" className="hover:text-brand-900 transition-colors">
                  Home
                </Link>
              </li>
              <ChevronRight className="h-3 w-3 text-gray-400" />
              <li>
                <Link href="/products" className="hover:text-brand-900 transition-colors">
                  Products
                </Link>
              </li>
              <ChevronRight className="h-3 w-3 text-gray-400" />
              <li>
                <span className="text-gray-600">{product.category}</span>
              </li>
              <ChevronRight className="h-3 w-3 text-gray-400" />
              <li className="truncate font-semibold text-brand-950" aria-current="page">
                {product.name}
              </li>
            </ol>
          </nav>

          {/* ── Product Hero ───────────────────────────────────── */}
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
            {/* Left: Product Media Gallery */}
            <div className="space-y-4">
              <div className="relative flex aspect-4/3 w-full items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-gradient-to-br from-brand-50/50 via-gray-50 to-brand-100/30 shadow-2xs">
                {product.images?.[0] ? (
                  <Image
                    src={product.images[0]}
                    alt={product.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 p-8 text-brand-900">
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-brand-200">
                      <Package className="h-10 w-10 text-brand-900" />
                    </div>
                    <span className="text-sm font-semibold text-brand-950">
                      {product.name}
                    </span>
                  </div>
                )}
                <div className="absolute top-4 left-4">
                  <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-brand-900 shadow-2xs ring-1 ring-brand-200 backdrop-blur-xs">
                    {product.category}
                  </span>
                </div>
              </div>

              {product.images && product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-3">
                  {product.images.slice(0, 4).map((imgUrl, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-square overflow-hidden rounded-xl border border-gray-200 bg-gray-50"
                    >
                      <Image
                        src={imgUrl}
                        alt={`${product.name} view ${idx + 1}`}
                        fill
                        sizes="120px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Guarantees */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-2.5 rounded-xl border border-gray-100 bg-gray-50/70 p-3 text-xs text-gray-700">
                  <Store className="h-4 w-4 text-brand-800 shrink-0" />
                  <span>Direct from local merchant</span>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl border border-gray-100 bg-gray-50/70 p-3 text-xs text-gray-700">
                  <Sparkles className="h-4 w-4 text-brand-800 shrink-0" />
                  <span>Authentic artisanal quality</span>
                </div>
              </div>
            </div>

            {/* Right: Product Details & Purchase Actions */}
            <div className="flex flex-col justify-between">
              <div>
                {/* Shop Link Header */}
                <div className="mb-3 flex items-center justify-between">
                  <Link
                    href={`/shops/${product.shopSlug}`}
                    className="group inline-flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-950 ring-1 ring-brand-200 transition-colors hover:bg-brand-100"
                  >
                    <Store className="h-3.5 w-3.5 text-brand-800" />
                    <span>Sold by {product.shopName}</span>
                    <ChevronRight className="h-3 w-3 text-brand-700 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  {product.origin && (
                    <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                      <MapPin className="h-3.5 w-3.5 text-gray-400" />
                      {product.origin}
                    </span>
                  )}
                </div>

                <h1 className="text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">
                  {product.name}
                </h1>

                {product.unit && (
                  <p className="mt-1 text-sm font-medium text-gray-500">
                    Unit: {product.unit}
                  </p>
                )}

                {/* ── Pricing Box ─────────────────────────────── */}
                <div className="my-6 rounded-2xl border border-gray-200 bg-gray-50/60 p-5">
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                    <div>
                      <span className="text-xs font-medium uppercase tracking-wider text-gray-500 block">
                        Retail Price (B2C)
                      </span>
                      <span className="text-3xl font-black text-brand-950">
                        {formatPrice(Math.round(product.retailPrice * 100))}
                      </span>
                    </div>

                    {/* Dual Pricing Callout if authorized */}
                    {isProPricingActive && (
                      <div className="rounded-xl border border-brand-300 bg-brand-50 px-3.5 py-2">
                        <div className="flex items-center gap-1.5 text-brand-950">
                          <ShieldCheck className="h-4 w-4 text-brand-800" />
                          <span className="text-xs font-bold uppercase tracking-wider text-brand-900">
                            Verified B2B Wholesale Price
                          </span>
                        </div>
                        <div className="text-2xl font-black text-brand-950">
                          {formatPrice(Math.round(product.professionalPrice! * 100))}
                        </div>
                      </div>
                    )}
                  </div>

                  {!isProPricingActive && (
                    <p className="mt-3 text-xs text-gray-500">
                      Are you a shop owner?{" "}
                      <Link
                        href="/sign-in"
                        className="font-semibold text-brand-900 underline hover:text-brand-950"
                      >
                        Sign in with a verified merchant account
                      </Link>{" "}
                      to view wholesale professional pricing.
                    </p>
                  )}
                </div>

                {/* Description */}
                <div className="prose prose-sm text-gray-700 max-w-none mb-6">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-gray-900 mb-2">
                    About this product
                  </h2>
                  <p>{product.description || "Freshly sourced from our local shop partner."}</p>
                </div>

                {/* Stock Indicator */}
                <div className="mb-6 flex items-center gap-2">
                  {product.inStock ? (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-green-700">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <span>In Stock ({product.stockQuantity ?? 10}+ units available)</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                      <AlertCircle className="h-4 w-4 text-amber-600" />
                      <span>Currently out of stock</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Order Action Button */}
              <div className="border-t border-gray-200 pt-6">
                <AddToCartButton
                  product={{
                    productId: product.id,
                    productName: product.name,
                    productSlug: product.slug,
                    shopId: product.shopId,
                    shopName: product.shopName,
                    shopSlug: product.shopSlug,
                    retailPrice: product.retailPrice,
                    professionalPrice: product.professionalPrice,
                    unit: product.unit,
                  }}
                  inStock={product.inStock}
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

