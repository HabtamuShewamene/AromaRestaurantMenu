"use client";

import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import CartManager from "@/features/cart/components/CartManager";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function CartPage() {
  const { locale, t } = useLanguage();

  return (
    <main className={`min-h-screen bg-background ${locale === "am" ? "font-amharic" : ""}`}>
      <Navbar />
      <section className="mx-auto max-w-4xl px-4 pt-28 pb-28 sm:pb-24">
        <div className="mb-8">
          <p className={`mb-2 text-xs uppercase text-primary font-semibold ${locale === "am" ? "font-amharic tracking-normal" : "tracking-[0.3em]"}`}>
            {t("cart.modal_eyebrow")}
          </p>
          <h1 className={`text-3xl sm:text-4xl font-bold tracking-tight text-foreground ${locale === "am" ? "font-amharic" : "font-playfair"}`}>
            {t("cart.modal_title")}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("cart.modal_subtitle")}
          </p>
        </div>
        <CartManager />
      </section>
      <Footer />
    </main>
  );
}
