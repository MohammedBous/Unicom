const STEPS = [
  {
    step: "01",
    title: "Browse local shops",
    description:
      "Search by product name, category, or let your location guide you to shops nearby.",
  },
  {
    step: "02",
    title: "Find what you need",
    description:
      "View real-time product availability and retail prices across multiple independent shops.",
  },
  {
    step: "03",
    title: "Connect or purchase",
    description:
      "Customers can contact shops directly. Business owners sign up to unlock professional pricing and streamlined ordering.",
  },
] as const;

/**
 * How it works section — Server Component.
 */
export function HowItWorksSection() {
  return (
    <section
      className="bg-white py-20 sm:py-24 border-t border-gray-100"
      aria-labelledby="how-it-works-heading"
    >
      <div className="container-page">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-900">
            Simple Process
          </span>
          <h2
            id="how-it-works-heading"
            className="mt-1 text-3xl font-extrabold tracking-tight text-gray-950 sm:text-4xl"
          >
            How it works
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-gray-600">
            Getting started takes only a few minutes.
          </p>
        </div>

        <ol
          className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3"
          aria-label="Steps to get started"
        >
          {STEPS.map((item, index) => (
            <li
              key={item.step}
              className="relative flex flex-col items-center text-center"
            >
              {/* Connector line between steps (desktop only) */}
              {index < STEPS.length - 1 && (
                <div
                  className="absolute left-1/2 top-6 hidden h-0.5 w-full bg-brand-100 md:block"
                  aria-hidden="true"
                />
              )}

              {/* Step number */}
              <div className="relative z-10 mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-900 text-sm font-extrabold text-white shadow-sm ring-4 ring-brand-50">
                {item.step}
              </div>

              <h3 className="text-base font-bold text-gray-950">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
