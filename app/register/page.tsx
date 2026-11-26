import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create an Account",
  description: "Register for a LocalMarket account to explore local independent shops.",
};

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-brand-50/40 via-white to-white">
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <RegisterForm />
      </main>
      <Footer />
    </div>
  );
}

