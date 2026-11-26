import { Suspense } from "react";
import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SignInForm } from "@/components/auth/SignInForm";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your LocalMarket customer or shop owner account.",
};

export default function SignInPage() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-brand-50/40 via-white to-white">
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="flex items-center justify-center p-12">
              <Loader2 className="h-8 w-8 animate-spin text-brand-900" />
            </div>
          }
        >
          <SignInForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

