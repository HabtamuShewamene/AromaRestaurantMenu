"use client";

import { MapPin, Phone, Clock } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function Footer() {
  const { locale, t } = useLanguage();
  const currentYear = new Date().getFullYear();

  return (
    <footer className={`border-t border-border bg-card/80 pt-12 pb-28 md:py-16 backdrop-blur-xl ${locale === "am" ? "font-amharic" : ""}`}>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 sm:gap-12 px-4 sm:px-6 lg:px-8 md:grid-cols-3">
        {/* Brand column */}
        <div className="col-span-1 md:col-span-2">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex items-center justify-center w-12 h-12 relative">
              <img src="/aroma-logo.png?v=3" alt="Aroma Logo" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col">
              <span className={`text-xl font-bold tracking-tight text-foreground ${locale === "am" ? "font-amharic" : "font-playfair"}`}>
                {t("brand.name")}
              </span>
              <span className={`text-[10px] text-primary font-semibold -mt-1 ${locale === "am" ? "font-amharic tracking-normal" : "tracking-[0.25em] uppercase"}`}>
                {t("brand.subtitle")}
              </span>
            </div>
          </div>
          <p className="mb-6 max-w-sm text-sm text-muted-foreground leading-relaxed">
            {t("footer.description")}
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="w-4 h-4 text-primary" />
            <span>{t("footer.open_daily")}</span>
          </div>
        </div>

        {/* Contact Info */}
        <div>
          <h4 className="mb-4 text-sm font-bold text-foreground uppercase tracking-wider">
            {t("footer.contact_heading")}
          </h4>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
              <span className="flex flex-col">
                <span>{t("footer.address_line1")}</span>
                <span>{t("footer.address_line2")}</span>
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-primary flex-shrink-0" />
              <span className="font-mono">+251 959 104 671</span>
            </li>
            <li className="flex items-center gap-3 pt-2 border-t border-border">
              <div className="flex items-center gap-1.5">
                <a href="https://facebook.com/aroma_restaurant" target="_blank" rel="noopener noreferrer" className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors">
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                  </svg>
                </a>
                <a href="https://instagram.com/aroma_restaurant" target="_blank" rel="noopener noreferrer" className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
                  </svg>
                </a>
                <a href="https://www.tiktok.com/@aromarestaurantdb" target="_blank" rel="noopener noreferrer" className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors">
                  <span className="font-extrabold text-[15px] leading-none mb-0.5">♪</span>
                </a>
              </div>
              <a href="https://www.tiktok.com/@aromarestaurantdb" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors text-sm font-medium">
                @aromarestaurantdb
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 mt-8 sm:mt-12 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-xs text-muted-foreground text-center sm:text-left">
        <p>{t("footer.rights").replace("{year}", String(currentYear))}</p>
        <p>{t("footer.crafted")}</p>
      </div>
    </footer>
  );
}
