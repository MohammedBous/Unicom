import Link from "next/link";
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
      className="flex flex-col justify-between overflow-hidden rounded-xl border border-gray-200 bg-white p-6 shadow-xs transition-all duration-200 hover:border-brand-300 hover:shadow-md"
    >
      <div>
        {/* Header: Avatar / Icon & Status Badge */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-900 text-white shadow-xs">
              <Store className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <span className="inline-block rounded-md bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-900 border border-brand-100">
                {shop.category}
              </span>
              <h3 className="mt-1 text-lg font-bold text-gray-950">
                <Link href={`/shops/${shop.slug}`} className="hover:text-brand-900 transition-colors">
                  {shop.name}
                </Link>
              </h3>
            </div>
          </div>

          {shop.verified ? (
            <span
              className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-900 ring-1 ring-inset ring-brand-300"
              title="Verified local business"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-brand-700" />
              Verified
            </span>
          ) : (
            <span
              className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-600/20"
              title="Verification in progress"
            >
              Pending
            </span>
          )}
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

      {/* Footer / Action */}
      <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4">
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
