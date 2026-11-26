import Link from "next/link";
import { ShoppingBag, ShieldCheck, Heart } from "lucide-react";

const FOOTER_LINKS = {
  Platform: [
    { label: "Products", href: "/products" },
    { label: "Shops", href: "/shops" },
    { label: "Sign In", href: "/sign-in" },
  ],
  "For Business": [
    { label: "List Your Shop", href: "/register" },
    { label: "Professional Pricing", href: "/shops" },
    { label: "Verification Guidelines", href: "/shops" },
  ],
  Company: [
    { label: "About LocalMarket", href: "/" },
    { label: "Community Charter", href: "/" },
    { label: "Local Impact", href: "/" },
  ],
} as const;

/**
 * Site footer — Server Component.
 * Styled with a sophisticated dark green theme with crisp white contrast.
 */
export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-brand-900 bg-brand-950 text-gray-200" role="contentinfo">
      <div className="container-page py-14 sm:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              href="/"
              className="flex items-center gap-2.5 font-bold text-white transition-opacity hover:opacity-90"
              aria-label="LocalMarket — home"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-800 text-white shadow-xs">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="text-xl font-extrabold tracking-tight">LocalMarket</span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-gray-300">
              Connecting customers with authentic independent local shops, and enabling
              verified business owners to access professional wholesale prices.
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-brand-300">
              <ShieldCheck className="h-4 w-4 text-brand-400" />
              <span>Dedicated to independent local commerce</span>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
            <div key={category}>
              <h3 className="text-xs font-bold uppercase tracking-wider text-brand-200">
                {category}
              </h3>
              <ul className="mt-4 space-y-2.5" role="list">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-gray-300 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-brand-900 pt-8 sm:flex-row text-xs text-gray-400">
          <p>
            &copy; {currentYear} LocalMarket Inc. Built with care for local communities.
          </p>
          <p className="flex items-center gap-1 text-gray-300">
            <span>Supporting local artisans &amp; independent shops</span>
            <Heart className="h-3.5 w-3.5 text-brand-400 fill-brand-400" />
          </p>
        </div>
      </div>
    </footer>
  );
}
