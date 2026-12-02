import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { getShopBySlug } from "@/modules/shops/queries";
import { getShopProducts } from "@/modules/products/queries";
import { getCurrentUser } from "@/modules/auth/session";
import { canViewProfessionalPricing } from "@/modules/marketplace/permissions";
import { ProductCard } from "@/components/marketplace/ProductCard";
import {
  Store,
  MapPin,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  ChevronRight,
  Package,
} from "lucide-react";

interface ShopPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ShopPageProps): Promise<Metadata> {
  const { slug } = await params;
  const shop = await getShopBySlug(slug);

  if (!shop) {
    return { title: "Shop Not Found" };
  }

  return {
    title: `${shop.name} — Local Marketplace Storefront`,
    description:
      shop.description ||
      `Discover and order products from ${shop.name} on Unicom.`,
  };
}

export default async function ShopDetailPage({ params }: ShopPageProps) {
  const { slug } = await params;
  const user = await getCurrentUser();
  const shop = await getShopBySlug(slug);

  if (!shop) {
    notFound();
  }

  const products = await getShopProducts(shop.slug, user);
  const canSeePro = canViewProfessionalPricing(user);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1 pb-16">
        {/* ── Shop Banner & Profile Header ───────────────────────── */}
        <section className="border-b border-gray-200 bg-gradient-to-b from-brand-50/70 via-white to-white pt-8 pb-10">
          <div className="container-page">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex items-center gap-2 text-xs font-medium text-gray-500">
                <li>
                  <Link href="/" className="hover:text-brand-900 transition-colors">
                    Home
                  </Link>
                </li>
                <ChevronRight className="h-3 w-3 text-gray-400" />
                <li>
                  <Link href="/shops" className="hover:text-brand-900 transition-colors">
                    Shops
                  </Link>
                </li>
                <ChevronRight className="h-3 w-3 text-gray-400" />
                <li className="font-semibold text-brand-950" aria-current="page">
                  {shop.name}
                </li>
              </ol>
            </nav>

            {(shop.banner || shop.logo) && (
              <div className="relative mb-8 h-52 w-full overflow-hidden rounded-2xl border border-gray-200 bg-brand-950/5 shadow-sm sm:h-64">
                <Image
                  src={shop.banner || shop.logo || ""}
                  alt={`${shop.name} storefront`}
                  fill
                  sizes="(max-width: 1280px) 100vw, 1200px"
                  className="object-cover"
                  priority
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
              </div>
            )}

            <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
              <div className="flex items-start gap-5">
                {shop.logo || shop.banner ? (
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-brand-900 shadow-md ring-1 ring-brand-950/20">
                    <Image
                      src={shop.logo || shop.banner || ""}
                      alt={shop.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-brand-900 text-white shadow-md ring-1 ring-brand-950/20">
                    <Store className="h-10 w-10" />
                  </div>
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl font-black tracking-tight text-brand-950 sm:text-3xl">
                      {shop.name}
                    </h1>
                    {shop.status === "VERIFIED" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-900 ring-1 ring-brand-300">
                        <CheckCircle2 className="h-3.5 w-3.5 text-brand-700" />
                        Verified Business
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-300">
                        Pending Verification
                      </span>
                    )}
                  </div>

                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600">
                    {shop.description || "Independent community shop partner."}
                  </p>

                  {/* Metadata Chips */}
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-gray-600">
                    {shop.address && (
                      <div className="flex items-center gap-1.5 font-medium">
                        <MapPin className="h-4 w-4 text-brand-800" />
                        <span>
                          {shop.address.street}, {shop.address.city}
                        </span>
                      </div>
                    )}
                    {shop.openingHours && (
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-brand-800" />
                        <span>{shop.openingHours}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5">
                      <Phone className="h-4 w-4 text-brand-800" />
                      <span>{shop.contactPhone}</span>
                    </div>
                    {shop.contactEmail && (
                      <div className="flex items-center gap-1.5">
                        <Mail className="h-4 w-4 text-brand-800" />
                        <span>{shop.contactEmail}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Status summary box */}
              <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-2xs md:w-56 shrink-0">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 block">
                  Catalog Overview
                </span>
                <span className="text-2xl font-black text-brand-950">
                  {products.length} Products
                </span>
                <p className="mt-1 text-xs text-gray-500">
                  Available for pickup or direct local delivery request.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Shop Products Grid ─────────────────────────────────── */}
        <section className="container-page mt-10">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-brand-950">
                Storefront Products
              </h2>
              <p className="text-xs text-gray-500">
                Showing all items published by {shop.name}
              </p>
            </div>
          </div>

          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-gray-50/50 p-12 text-center">
              <Package className="h-12 w-12 text-gray-400 mb-3" />
              <h3 className="text-base font-semibold text-gray-900">No products published yet</h3>
              <p className="mt-1 max-w-sm text-xs text-gray-500">
                This shop hasn&apos;t added any items to its digital catalog yet. Check back soon!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={{
                    id: product.id,
                    name: product.name,
                    slug: product.slug,
                    description: product.description || "",
                    shopId: product.shopId,
                    shopName: product.shopName,
                    shopSlug: product.shopSlug,
                    category: product.category,
                    retailPrice: product.retailPrice,
                    professionalPrice: product.professionalPrice ?? undefined,
                    inStock: product.inStock,
                    stockQuantity: product.stockQuantity ?? 10,
                    featured: false,
                    imageUrl: product.images?.[0] ?? "",
                    images: product.images,
                    unit: product.unit || "unit",
                    origin: product.origin || shop.address?.city || "Local",
                  }}
                  canViewProPrice={canSeePro}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

