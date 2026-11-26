"use client";

import { useState } from "react";
import Link from "next/link";
import { registerShopAction } from "@/modules/shops/actions";
import { registerShopSchema, type RegisterShopInput } from "@/modules/shops/schemas";
import {
  Store,
  MapPin,
  Phone,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowRight,
} from "lucide-react";

const CATEGORY_OPTIONS = [
  "Fresh Produce & Organic",
  "Artisanal Bakery & Pastry",
  "Specialty Coffee & Teas",
  "Dairy & Local Cheeses",
  "Regional Wines & Craft Beers",
  "Handcrafted & Home Goods",
  "Butchery & Charcuterie",
  "Florist & Botanical",
  "General Local Retail",
];

export function RegisterShopForm() {
  const [formData, setFormData] = useState<RegisterShopInput>({
    name: "",
    category: CATEGORY_OPTIONS[0],
    description: "",
    contactPhone: "",
    contactEmail: "",
    street: "",
    city: "",
    postalCode: "",
    region: "",
    country: "FR",
    openingHours: "Mon - Sat: 08:30 - 19:00",
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const clientCheck = registerShopSchema.safeParse(formData);
    if (!clientCheck.success) {
      setFieldErrors(clientCheck.error.flatten().fieldErrors);
      return;
    }

    setIsLoading(true);

    try {
      const res = await registerShopAction(clientCheck.data);

      if (!res.ok) {
        setFormError(res.error || "Unable to submit shop application.");
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        setIsLoading(false);
        return;
      }

      setIsSuccess(true);
      setIsLoading(false);
    } catch {
      setFormError("An unexpected error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="rounded-2xl border border-brand-200 bg-brand-50/50 p-8 text-center shadow-xs">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-900 text-white shadow-md">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="mt-5 text-2xl font-bold tracking-tight text-brand-950">
          Shop Application Submitted!
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-gray-700">
          Your shop <strong className="text-brand-900">{formData.name}</strong> has been registered with status <span className="font-semibold text-amber-800">PENDING REVIEW</span>.
        </p>
        <p className="mx-auto mt-2 max-w-md text-xs text-gray-500">
          Our platform administrators review new merchant registrations to ensure local provenance. You will receive an email once your storefront is verified.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-brand-950"
          >
            <span>Open Vendor Dashboard</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/shops"
            className="inline-flex items-center rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Explore Marketplace
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8" noValidate>
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
          <span>{formError}</span>
        </div>
      )}

      {/* ── 1. Shop Identity ───────────────────────────────────── */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs">
        <div className="flex items-center gap-2.5 border-b border-gray-100 pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-900">
            <Store className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900">Shop Identity</h3>
            <p className="text-xs text-gray-500">Public profile and category classification</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="name" className="block text-xs font-semibold text-gray-700">
              Shop Name *
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              disabled={isLoading}
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Boucherie Saint-Antoine"
              className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm placeholder-gray-400 focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800"
            />
            {fieldErrors.name && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.name[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="category" className="block text-xs font-semibold text-gray-700">
              Business Category *
            </label>
            <select
              id="category"
              name="category"
              disabled={isLoading}
              value={formData.category}
              onChange={handleChange}
              className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800 bg-white"
            >
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="openingHours" className="block text-xs font-semibold text-gray-700">
              Operating Hours
            </label>
            <div className="relative mt-1">
              <input
                id="openingHours"
                name="openingHours"
                type="text"
                disabled={isLoading}
                value={formData.openingHours}
                onChange={handleChange}
                placeholder="Tue - Sat: 08:00 - 19:30"
                className="block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm placeholder-gray-400 focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="description" className="block text-xs font-semibold text-gray-700">
              Shop Description & Specialty
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              disabled={isLoading}
              value={formData.description}
              onChange={handleChange}
              placeholder="Tell customers about your story, heritage recipes, and local sourcing..."
              className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm placeholder-gray-400 focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800"
            />
          </div>
        </div>
      </div>

      {/* ── 2. Contact Details ─────────────────────────────────── */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs">
        <div className="flex items-center gap-2.5 border-b border-gray-100 pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-900">
            <Phone className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900">Contact Information</h3>
            <p className="text-xs text-gray-500">For order inquiries and buyer communications</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contactPhone" className="block text-xs font-semibold text-gray-700">
              Direct Phone Number *
            </label>
            <input
              id="contactPhone"
              name="contactPhone"
              type="tel"
              required
              disabled={isLoading}
              value={formData.contactPhone}
              onChange={handleChange}
              placeholder="+33 1 23 45 67 89"
              className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm placeholder-gray-400 focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800"
            />
            {fieldErrors.contactPhone && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.contactPhone[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="contactEmail" className="block text-xs font-semibold text-gray-700">
              Public Business Email
            </label>
            <input
              id="contactEmail"
              name="contactEmail"
              type="email"
              disabled={isLoading}
              value={formData.contactEmail}
              onChange={handleChange}
              placeholder="contact@myshop.fr"
              className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm placeholder-gray-400 focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800"
            />
          </div>
        </div>
      </div>

      {/* ── 3. Store Location ──────────────────────────────────── */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs">
        <div className="flex items-center gap-2.5 border-b border-gray-100 pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-900">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900">Physical Store Location</h3>
            <p className="text-xs text-gray-500">Helps nearby customers discover your storefront</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="sm:col-span-3">
            <label htmlFor="street" className="block text-xs font-semibold text-gray-700">
              Street Address *
            </label>
            <input
              id="street"
              name="street"
              type="text"
              required
              disabled={isLoading}
              value={formData.street}
              onChange={handleChange}
              placeholder="14 Rue du Commerce"
              className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm placeholder-gray-400 focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800"
            />
            {fieldErrors.street && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.street[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="city" className="block text-xs font-semibold text-gray-700">
              City / Town *
            </label>
            <input
              id="city"
              name="city"
              type="text"
              required
              disabled={isLoading}
              value={formData.city}
              onChange={handleChange}
              placeholder="Bordeaux"
              className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm placeholder-gray-400 focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800"
            />
            {fieldErrors.city && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.city[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="postalCode" className="block text-xs font-semibold text-gray-700">
              Postal Code *
            </label>
            <input
              id="postalCode"
              name="postalCode"
              type="text"
              required
              disabled={isLoading}
              value={formData.postalCode}
              onChange={handleChange}
              placeholder="33000"
              className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm placeholder-gray-400 focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800"
            />
            {fieldErrors.postalCode && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.postalCode[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="region" className="block text-xs font-semibold text-gray-700">
              Region / Département
            </label>
            <input
              id="region"
              name="region"
              type="text"
              disabled={isLoading}
              value={formData.region}
              onChange={handleChange}
              placeholder="Nouvelle-Aquitaine"
              className="mt-1 block w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm placeholder-gray-400 focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Link
          href="/shops"
          className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isLoading}
          className="flex items-center gap-2 rounded-xl bg-brand-900 px-6 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-brand-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800 disabled:opacity-60"
        >
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          Submit Shop for Verification
        </button>
      </div>
    </form>
  );
}
