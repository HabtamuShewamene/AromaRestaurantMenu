"use client";

import Link from "next/link";
import { User, ChefHat, Menu as MenuIcon, X, ShoppingBag, Shield, LogOut, Globe } from "lucide-react";
import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { useCart } from "@/components/providers/CartProvider";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: session } = useSession();
  const { cartCount, setIsCartOpen } = useCart();
  const { locale, setLocale, t } = useLanguage();
  const pathname = usePathname();
  const role = (session?.user as { role?: string } | undefined)?.role;

  const navLinkClass = (active: boolean) =>
    `px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
      locale === "am" ? "font-amharic" : ""
    } ${
      active
        ? "bg-primary/12 text-primary font-semibold border border-primary/20"
        : "text-muted-foreground hover:text-foreground hover:bg-secondary/70 border border-transparent"
    }`;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/85 border-b border-border backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <div className="flex h-16 md:h-20 items-center justify-between gap-2 md:gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2 md:gap-3 group min-w-0 shrink">
            <div className="flex items-center justify-center w-9 h-9 md:w-11 md:h-11 relative shrink-0 group-hover:scale-105 transition-transform">
              <img src="/aroma-logo.png?v=3" alt="Aroma Logo" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className={`text-lg md:text-xl font-bold tracking-tight text-foreground group-hover:text-primary transition-colors truncate ${locale === "am" ? "font-amharic" : "font-playfair"}`}>
                {t("brand.name")}
              </span>
              <span className={`text-[9px] md:text-[10px] text-primary font-semibold -mt-1 truncate ${locale === "am" ? "font-amharic tracking-normal" : "tracking-[0.22em] md:tracking-[0.25em] uppercase"}`}>
                {t("brand.subtitle")}
              </span>
            </div>
          </Link>

          {/* Center Navigation Links */}
          <div className="hidden md:flex items-center gap-1.5">
            <Link href="/" className={navLinkClass(pathname === "/")}>
              {t("navigation.home")}
            </Link>
            <Link href="/menu" className={navLinkClass(pathname === "/menu")}>
              {t("navigation.menu")}
            </Link>
            {session && (
              <Link href="/orders" className={navLinkClass(pathname.startsWith("/orders"))}>
                {t("navigation.my_orders")}
              </Link>
            )}
            {role === "ADMIN" && (
              <div className="flex items-center gap-1.5 ml-2 pl-2 border-l border-border">
                <Link
                  href="/kitchen"
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs font-bold text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 transition-all"
                >
                  <ChefHat className="h-3.5 w-3.5" /> Kitchen
                </Link>
                <Link
                  href="/admin/dashboard"
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary/10 border border-primary/25 text-xs font-bold text-primary hover:bg-primary/20 transition-all"
                >
                  <Shield className="h-3.5 w-3.5" /> Admin
                </Link>
              </div>
            )}
          </div>

          {/* Right Utility Actions (Uniform h-10 rounded-xl buttons) */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <div
              className="h-10 p-1 flex items-center gap-0.5 rounded-xl bg-secondary/70 border border-border"
              role="group"
              aria-label="Language switcher"
            >
              <Globe className="w-3.5 h-3.5 text-muted-foreground ml-1.5 mr-1 shrink-0" />
              <button
                type="button"
                onClick={() => setLocale("en")}
                className={`h-full px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  locale === "en"
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLocale("am")}
                className={`h-full px-2.5 rounded-lg text-xs font-bold font-amharic transition-all cursor-pointer ${
                  locale === "am"
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                አማ
              </button>
            </div>

            <ThemeToggle />

            {/* Cart Button with Aroma Primary Badge */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-secondary/70 border border-border text-foreground hover:text-primary hover:border-primary/40 transition-all group cursor-pointer"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-[18px] h-[18px] transition-transform group-hover:scale-105" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex items-center justify-center min-w-[19px] h-[19px] px-1 text-[10px] font-extrabold text-primary-foreground bg-primary rounded-full shadow-sm">
                  {cartCount}
                </span>
              )}
            </button>

            <div className="w-px h-6 bg-border mx-0.5" />

            {/* User Session */}
            {session ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 h-10 px-3.5 rounded-xl bg-secondary/70 border border-border">
                  <User className="h-4 w-4 text-primary shrink-0" />
                  <span className="text-xs font-semibold text-foreground max-w-[140px] truncate">
                    {session.user?.name || "Customer"}
                  </span>
                </div>
                <button
                  onClick={() => signOut()}
                  className="h-10 px-3 rounded-xl border border-border bg-transparent text-xs font-semibold text-muted-foreground hover:text-destructive hover:bg-destructive/10 hover:border-destructive/30 transition-all flex items-center gap-1.5 cursor-pointer"
                  title={t("navigation.logout")}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t("navigation.logout")}</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="h-10 px-5 rounded-xl bg-primary text-xs font-bold text-primary-foreground flex items-center justify-center transition-all hover:bg-primary/90 shadow-sm"
              >
                {t("navigation.login")}
              </Link>
            )}
          </div>

          {/* Mobile Actions (Uniform h-9 rounded-xl) */}
          <div className="flex items-center gap-1.5 md:hidden shrink-0">
            <div
              className="h-9 p-0.5 flex items-center gap-0.5 rounded-xl bg-secondary/70 border border-border"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                onClick={() => setLocale("en")}
                className={`h-full px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  locale === "en"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLocale("am")}
                className={`h-full px-2 rounded-lg text-[11px] font-bold font-amharic transition-all cursor-pointer ${
                  locale === "am"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                አማ
              </button>
            </div>
            <ThemeToggle />
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative w-9 h-9 flex items-center justify-center rounded-xl bg-secondary/70 border border-border text-foreground hover:text-primary transition-colors cursor-pointer"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-[17px] h-[17px]" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-extrabold text-primary-foreground bg-primary rounded-full">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setIsMenuOpen((open) => !open)}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-secondary/70 border border-border text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              aria-label="Toggle Menu"
            >
              {isMenuOpen ? <X className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMenuOpen && (
        <div className={`animate-in slide-in-from-top border-t border-border duration-200 md:hidden bg-card/95 backdrop-blur-2xl shadow-xl ${locale === "am" ? "font-amharic" : ""}`}>
          <div className="space-y-2 px-5 pt-4 pb-6">
            <Link
              href="/"
              onClick={() => setIsMenuOpen(false)}
              className={`block px-3.5 py-2.5 rounded-xl text-base font-medium transition-colors ${
                pathname === "/" ? "bg-primary/12 text-primary font-semibold" : "text-foreground hover:bg-secondary"
              }`}
            >
              {t("navigation.home")}
            </Link>
            <Link
              href="/menu"
              onClick={() => setIsMenuOpen(false)}
              className={`block px-3.5 py-2.5 rounded-xl text-base font-medium transition-colors ${
                pathname === "/menu" ? "bg-primary/12 text-primary font-semibold" : "text-foreground hover:bg-secondary"
              }`}
            >
              {t("navigation.menu_explorer")}
            </Link>
            <Link
              href="/cart"
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-base font-medium text-foreground hover:bg-secondary"
            >
              <span>{t("navigation.shopping_cart")}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-primary/15 text-primary text-xs font-bold">
                {cartCount} {t("cart.items")}
              </span>
            </Link>
            {session && (
              <Link
                href="/orders"
                onClick={() => setIsMenuOpen(false)}
                className={`block px-3.5 py-2.5 rounded-xl text-base font-medium transition-colors ${
                  pathname.startsWith("/orders") ? "bg-primary/12 text-primary font-semibold" : "text-foreground hover:bg-secondary"
                }`}
              >
                {t("navigation.order_history")}
              </Link>
            )}
            {role === "ADMIN" && (
              <Link
                href="/admin/dashboard"
                onClick={() => setIsMenuOpen(false)}
                className="block px-3.5 py-2.5 rounded-xl text-base font-semibold text-primary hover:bg-primary/10"
              >
                {t("navigation.admin_dashboard")}
              </Link>
            )}
            <div className="border-t border-border pt-4 mt-2 flex items-center justify-between">
              {session ? (
                <div className="flex items-center justify-between w-full px-1">
                  <span className="text-sm font-medium text-foreground">{session.user?.name}</span>
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      signOut();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-destructive/10 text-sm font-bold text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors cursor-pointer"
                  >
                    {t("navigation.logout")}
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full text-center py-3 rounded-xl bg-primary font-bold text-primary-foreground"
                >
                  {t("navigation.sign_in_register")}
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
