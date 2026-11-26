import { MapPin, Tag, ShieldCheck, Users } from "lucide-react";

const FEATURES = [
  {
    icon: MapPin,
    title: "Local Discovery",
    description:
      "Find products stocked by independent shops within your area. Filter by location to see what's available nearby.",
  },
  {
    icon: Tag,
    title: "Retail & Professional Prices",
    description:
      "Customers browse retail prices. Verified shop owners unlock professional pricing when purchasing from other shops.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Shops Only",
    description:
      "Every shop on the platform is manually verified. You can trust that the sellers are genuine local businesses.",
  },
  {
    icon: Users,
    title: "B2C & B2B in One Place",
    description:
      "Whether you're an everyday customer or a business owner restocking your shelves, LocalMarket works for you.",
  },
] as const;

/**
 * Features overview section — Server Component.
 */
export function FeaturesSection() {
  return (
    <section
      className="py-20 sm:py-24 bg-brand-50/20 border-t border-brand-100/60"
      aria-labelledby="features-heading"
    >
      <div className="container-page">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-900">
            Platform Capabilities
          </span>
          <h2
            id="features-heading"
            className="mt-1 text-3xl font-extrabold tracking-tight text-gray-950 sm:text-4xl"
          >
            Everything local commerce needs
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-gray-600">
            Built for customers, shop owners, and the local ecosystem that
            connects them.
          </p>
        </div>

        <ul
          className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4"
          role="list"
        >
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <li
                key={feature.title}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs transition-all hover:border-brand-400 hover:shadow-md"
              >
                <div className="mb-4 inline-flex rounded-xl bg-brand-900 p-3 text-white shadow-xs">
                  <Icon
                    className="h-6 w-6"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="text-base font-bold text-gray-950">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  {feature.description}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
