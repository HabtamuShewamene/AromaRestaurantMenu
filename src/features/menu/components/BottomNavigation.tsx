"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Home, UtensilsCrossed, ShoppingBag, ClipboardList, Shield, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCart } from "@/components/providers/CartProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function BottomNavigation() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { cartCount } = useCart();
  const { locale, t } = useLanguage();
  const [ripple, setRipple] = useState<string | null>(null);
  const role = (session?.user as { role?: string } | undefined)?.role;

  const navItems = [
    { icon: Home, labelKey: "navigation.home", href: "/" },
    { icon: UtensilsCrossed, labelKey: "navigation.menu", href: "/menu" },
    { icon: ShoppingBag, labelKey: "navigation.cart", href: "/cart", badge: cartCount },
    ...(session
      ? [{ icon: ClipboardList, labelKey: "navigation.my_orders", href: "/orders" }]
      : []),
    ...(role === "ADMIN"
      ? [{ icon: Shield, labelKey: "navigation.dashboard", href: "/admin/dashboard" }]
      : !session
      ? [{ icon: User, labelKey: "navigation.login", href: "/login" }]
      : []),
  ];

  const handleClick = (label: string) => {
    setRipple(label);
    setTimeout(() => setRipple(null), 600);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center safe-bottom pb-3 px-3 pointer-events-none md:hidden">
      <motion.nav
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md flex items-center justify-around gap-1 px-2 py-1.5 rounded-2xl pointer-events-auto bg-card/95 backdrop-blur-2xl border border-border shadow-xl"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const label = t(item.labelKey);
          const isActive =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

          return (
            <Link
              key={item.labelKey}
              href={item.href}
              onClick={() => handleClick(item.labelKey)}
              className="relative flex-1 min-w-0 flex flex-col items-center justify-center h-13 px-1 rounded-xl group"
            >
              {/* Active background */}
              {isActive && (
                <motion.div
                  layoutId="bottom-nav-active"
                  className="absolute inset-0 rounded-xl bg-primary/15 border border-primary/30"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}

              {/* Ripple effect */}
              {ripple === item.labelKey && (
                <motion.div
                  initial={{ scale: 0, opacity: 0.4 }}
                  animate={{ scale: 2.5, opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  className="absolute inset-0 rounded-xl bg-primary/20"
                />
              )}

              {/* Icon & Badge */}
              <div className="relative">
                <Icon
                  className={`w-[18px] h-[18px] transition-all duration-200 ${
                    isActive
                      ? "text-primary drop-shadow-[0_0_6px_rgba(78,155,38,0.45)]"
                      : "text-muted-foreground group-hover:text-foreground"
                  }`}
                  strokeWidth={isActive ? 2.2 : 1.75}
                />
                
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 flex items-center justify-center min-w-[16px] h-[16px] px-1 text-[9px] font-bold text-primary-foreground bg-primary rounded-full shadow-sm">
                    {item.badge}
                  </span>
                )}
              </div>

              {/* Label */}
              <span
                className={`text-[10px] leading-tight mt-1 font-medium tracking-tight truncate max-w-full text-center transition-colors duration-200 ${locale === "am" ? "font-amharic" : ""} ${
                  isActive ? "text-primary font-bold" : "text-muted-foreground"
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </motion.nav>
    </div>
  );
}
