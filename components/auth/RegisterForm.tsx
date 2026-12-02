"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerUser } from "@/modules/auth/actions";
import { registerSchema } from "@/modules/auth/schemas";
import {
  AlertCircle,
  Check,
  Loader2,
  Lock,
  Mail,
  Store,
  User,
} from "lucide-react";

export function RegisterForm() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    accountType: "CUSTOMER" as "CUSTOMER" | "SHOP_OWNER",
    shopName: "",
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Live password policy checks
  const passwordChecks = {
    length: formData.password.length >= 8,
    uppercase: /[A-Z]/.test(formData.password),
    lowercase: /[a-z]/.test(formData.password),
    number: /[0-9]/.test(formData.password),
    special: /[^A-Za-z0-9]/.test(formData.password),
    matches:
      formData.password.length > 0 &&
      formData.password === formData.confirmPassword,
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear specific field error on change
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

    // Client-side quick check using Zod
    const payload =
      formData.accountType === "SHOP_OWNER"
        ? formData
        : {
            name: formData.name,
            email: formData.email,
            password: formData.password,
            confirmPassword: formData.confirmPassword,
          };

    const clientValidation = registerSchema.safeParse(payload);
    if (!clientValidation.success) {
      setFieldErrors(clientValidation.error.flatten().fieldErrors);
      return;
    }

    setIsLoading(true);

    try {
      const res = await registerUser(clientValidation.data);

      if (!res.ok) {
        setFormError(res.error || "Failed to register account.");
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
        }
        setIsLoading(false);
        return;
      }

      // Success: redirect to sign-in with appropriate status flag
      if (res.data?.pendingApproval) {
        router.push("/sign-in?pending=1");
      } else {
        router.push("/sign-in?registered=1");
      }
    } catch {
      setFormError("An unexpected error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Join Unicom to browse nearby shops and support local businesses
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          aria-live="polite"
          className="mb-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Account Type Selector */}
        <div>
          <span className="block text-sm font-medium text-gray-700 mb-1.5">
            Account Type
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isLoading}
              onClick={() =>
                setFormData((prev) => ({ ...prev, accountType: "CUSTOMER" }))
              }
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                formData.accountType === "CUSTOMER"
                  ? "border-brand-900 bg-brand-900 text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              <User className="h-3.5 w-3.5" />
              Customer
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() =>
                setFormData((prev) => ({ ...prev, accountType: "SHOP_OWNER" }))
              }
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                formData.accountType === "SHOP_OWNER"
                  ? "border-brand-900 bg-brand-900 text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Store className="h-3.5 w-3.5" />
              Shop Owner
            </button>
          </div>
          {formData.accountType === "SHOP_OWNER" && (
            <p className="mt-1.5 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5">
              Shop owner accounts require administrator approval before you can sign in and enter products.
            </p>
          )}
        </div>

        {/* Shop Name (for Shop Owner registrations) */}
        {formData.accountType === "SHOP_OWNER" && (
          <div>
            <label
              htmlFor="shopName"
              className="block text-sm font-medium text-gray-700"
            >
              Shop Name
            </label>
            <div className="relative mt-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <Store className="h-5 w-5" aria-hidden="true" />
              </div>
              <input
                id="shopName"
                name="shopName"
                type="text"
                required
                disabled={isLoading}
                value={formData.shopName}
                onChange={handleChange}
                aria-invalid={!!fieldErrors.shopName}
                aria-describedby={fieldErrors.shopName ? "shopName-error" : undefined}
                className="block w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 text-sm placeholder-gray-400 focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800 disabled:bg-gray-50 disabled:text-gray-500"
                placeholder="Oakwood Artisan Bakery"
              />
            </div>
            {fieldErrors.shopName && (
              <p id="shopName-error" className="mt-1 text-xs text-red-600">
                {fieldErrors.shopName[0]}
              </p>
            )}
          </div>
        )}

        {/* Full Name */}
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700"
          >
            Full Name
          </label>
          <div className="relative mt-1">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <User className="h-5 w-5" aria-hidden="true" />
            </div>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              required
              disabled={isLoading}
              value={formData.name}
              onChange={handleChange}
              aria-invalid={!!fieldErrors.name}
              aria-describedby={fieldErrors.name ? "name-error" : undefined}
              className="block w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 text-sm placeholder-gray-400 focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800 disabled:bg-gray-50 disabled:text-gray-500"
              placeholder="Jane Doe"
            />
          </div>
          {fieldErrors.name && (
            <p id="name-error" className="mt-1 text-xs text-red-600">
              {fieldErrors.name[0]}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-gray-700"
          >
            Email address
          </label>
          <div className="relative mt-1">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </div>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={isLoading}
              value={formData.email}
              onChange={handleChange}
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
              className="block w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 text-sm placeholder-gray-400 focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800 disabled:bg-gray-50 disabled:text-gray-500"
              placeholder="you@example.com"
            />
          </div>
          {fieldErrors.email && (
            <p id="email-error" className="mt-1 text-xs text-red-600">
              {fieldErrors.email[0]}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-gray-700"
          >
            Password
          </label>
          <div className="relative mt-1">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              disabled={isLoading}
              value={formData.password}
              onChange={handleChange}
              aria-invalid={!!fieldErrors.password}
              aria-describedby="password-rules"
              className="block w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 text-sm placeholder-gray-400 focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800 disabled:bg-gray-50 disabled:text-gray-500"
              placeholder="••••••••"
            />
          </div>
          {fieldErrors.password && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.password[0]}</p>
          )}

          {/* Password policy requirements feedback */}
          <div
            id="password-rules"
            className="mt-2 space-y-1 rounded-lg bg-gray-50 p-2.5 text-xs text-gray-600"
          >
            <p className="font-medium text-gray-700">Password requirements:</p>
            <ul className="grid grid-cols-2 gap-1">
              <li
                className={`flex items-center gap-1.5 ${
                  passwordChecks.length ? "text-green-700" : "text-gray-500"
                }`}
              >
                {passwordChecks.length ? (
                  <Check className="h-3.5 w-3.5 text-green-600" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
                )}
                8+ characters
              </li>
              <li
                className={`flex items-center gap-1.5 ${
                  passwordChecks.uppercase ? "text-green-700" : "text-gray-500"
                }`}
              >
                {passwordChecks.uppercase ? (
                  <Check className="h-3.5 w-3.5 text-green-600" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
                )}
                Uppercase letter
              </li>
              <li
                className={`flex items-center gap-1.5 ${
                  passwordChecks.lowercase ? "text-green-700" : "text-gray-500"
                }`}
              >
                {passwordChecks.lowercase ? (
                  <Check className="h-3.5 w-3.5 text-green-600" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
                )}
                Lowercase letter
              </li>
              <li
                className={`flex items-center gap-1.5 ${
                  passwordChecks.number ? "text-green-700" : "text-gray-500"
                }`}
              >
                {passwordChecks.number ? (
                  <Check className="h-3.5 w-3.5 text-green-600" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
                )}
                One number
              </li>
              <li
                className={`flex items-center gap-1.5 col-span-2 ${
                  passwordChecks.special ? "text-green-700" : "text-gray-500"
                }`}
              >
                {passwordChecks.special ? (
                  <Check className="h-3.5 w-3.5 text-green-600" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
                )}
                One special character (!@#$%^&*)
              </li>
            </ul>
          </div>
        </div>

        {/* Confirm Password */}
        <div>
          <label
            htmlFor="confirmPassword"
            className="block text-sm font-medium text-gray-700"
          >
            Confirm Password
          </label>
          <div className="relative mt-1">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              disabled={isLoading}
              value={formData.confirmPassword}
              onChange={handleChange}
              aria-invalid={!!fieldErrors.confirmPassword}
              aria-describedby={
                fieldErrors.confirmPassword ? "confirm-error" : undefined
              }
              className="block w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 text-sm placeholder-gray-400 focus:border-brand-800 focus:outline-none focus:ring-1 focus:ring-brand-800 disabled:bg-gray-50 disabled:text-gray-500"
              placeholder="••••••••"
            />
          </div>
          {fieldErrors.confirmPassword && (
            <p id="confirm-error" className="mt-1 text-xs text-red-600">
              {fieldErrors.confirmPassword[0]}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="mt-2 flex w-full items-center justify-center rounded-lg bg-brand-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating account…
            </>
          ) : (
            "Create Account"
          )}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-gray-600">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-semibold text-brand-900 transition-colors hover:text-brand-950"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
}
