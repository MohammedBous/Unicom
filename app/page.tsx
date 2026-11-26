import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { CategorySection } from "@/components/sections/CategorySection";
import { FeaturedProductsSection } from "@/components/sections/FeaturedProductsSection";
import { FeaturedShopsSection } from "@/components/sections/FeaturedShopsSection";
import { FeaturesSection } from "@/components/sections/FeaturesSection";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { getCurrentUser } from "@/modules/auth/session";
import { canViewProfessionalPricing } from "@/modules/marketplace/permissions";

/**
 * Landing page (/).
 *
 * React Server Component — runs on the server.
 * Queries current user session to determine professional pricing authorization.
 */
export default async function HomePage() {
  const user = await getCurrentUser();
  const canViewProPrice = canViewProfessionalPricing(user);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>
      <Header />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <CategorySection />
        <FeaturedProductsSection canViewProPrice={canViewProPrice} />
        <FeaturedShopsSection />
        <FeaturesSection />
        <HowItWorksSection />
      </main>
      <Footer />
    </div>
  );
}
