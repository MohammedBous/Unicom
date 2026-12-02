import Link from "next/link";
import Image from "next/image";
import { type SampleShop } from "@/modules/marketplace/sample-data";
import {
  MapPin,
  CheckCircle2,
  Phone,
  Mail,
  Clock,
  Store,
  ArrowRight,
} from "lucide-react";

interface ShopCardProps {
  shop: SampleShop;
}

export function ShopCard({ shop }: ShopCardProps) {
  return (
    <article
      id={shop.slug}
      className="group flex flex-col justify-between overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs transition-all duration-200 hover:border-brand-300 hover:shadow-md"
    >
      <div>
        {/* Storefront Photo Banner */}
        <Link
          href={`/shops/${shop.slug}`}
          className="relative block h-44 w-full overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-950"
        >
          {shop.imageUrl ? (
            <Image
              src={shop.imageUrl}
              alt={`${shop.name} storefront`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-white/80">
              <Store className="h-12 w-12" aria-hidden="true" />
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

          {/* Status badge */}
          <div className="absolute right-3 top-3">
            {shop.verified ? (
              <span
                className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-brand-900 shadow-xs ring-1 ring-inset ring-brand-300 backdrop-blur-xs"
                title="Verified local business"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-brand-700" />
                Verified
              </span>
            ) : (
              <span
                className="inline-flex items-center rounded-full bg-amber-50/95 px-2.5 py-1 text-xs font-medium text-amber-800 shadow-xs ring-1 ring-inset ring-amber-600/20 backdrop-blur-xs"
                title="Verification in progress"
              >
                Pending
              </span>
            )}
          </div>

          {/* Category pill */}
          <div className="absolute bottom-3 left-3">
            <span className="inline-block rounded-md bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-brand-900 shadow-xs backdrop-blur-xs">
              {shop.category}
            </span>
          </div>
        </Link>

        {/* Body */}
        <div className="p-6 pb-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-900 text-white shadow-xs">
              <Store className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-gray-950 leading-snug">
              <Link href={`/shops/${shop.slug}`} className="hover:text-brand-900 transition-colors">
                {shop.name}
              </Link>
            </h3>
          </div>

          {/* Location */}
          <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-gray-700">
            <MapPin className="h-4 w-4 text-brand-800 flex-shrink-0" />
            <span>
              {shop.address}, {shop.city} ({shop.region})
            </span>
          </div>

          {/* Description */}
          <p className="mt-3 text-sm leading-relaxed text-gray-600">
            {shop.description}
          </p>

          {/* Details: Opening hours, Phone, Email */}
          <div className="mt-4 space-y-1.5 border-t border-gray-100 pt-3 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-brand-700" />
              <span>{shop.openingHours}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-brand-700" />
              <span>{shop.phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-brand-700" />
              <span className="truncate">{shop.email}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer / Action */}
      <div className="mt-5 flex items-center justify-between border-t border-gray-100 px-6 py-4">
        <span className="text-xs font-semibold text-brand-900">
          {shop.productCount} products listed
        </span>
        <Link
          href={`/shops/${shop.slug}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-brand-900 transition-colors hover:text-brand-950 hover:underline"
        >
          <span>Visit storefront</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
