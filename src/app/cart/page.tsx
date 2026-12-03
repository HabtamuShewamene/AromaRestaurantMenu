"use client";

import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import CartManager from "@/features/cart/components/CartManager";
import BottomNavigation from "@/features/menu/components/BottomNavigation";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function CartPage() {
  const { locale, t } = useLanguage();

  return (
    <main className={`min-h-screen bg-background ${locale === "am" ? "font-amharic" : ""}`}>
      <Navbar />
      <section className="mx-auto max-w-4xl px-3 sm:px-4 pt-22 sm:pt-28 pb-28 sm:pb-24">
        <div className="mb-6 sm:mb-8">
          <p className={`mb-1.5 sm:mb-2 text-[10px] sm:text-xs uppercase text-primary font-semibold ${locale === "am" ? "font-amharic tracking-normal" : "tracking-[0.25em] sm:tracking-[0.3em]"}`}>
            {t("cart.modal_eyebrow")}
          </p>
          <h1 className={`text-2xl sm:text-4xl font-bold tracking-tight text-foreground ${locale === "am" ? "font-amharic" : "font-playfair"}`}>
            {t("cart.modal_title")}
          </h1>
          <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-muted-foreground">
            {t("cart.modal_subtitle")}
          </p>
        </div>
        <CartManager />
      </section>
      <Footer />
      <BottomNavigation />
    </main>
  );
}
