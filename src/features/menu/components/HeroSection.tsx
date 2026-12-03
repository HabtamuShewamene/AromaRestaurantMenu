"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/providers/LanguageProvider";

const HERO_IMAGES = [
  "/slider-0.jpeg",
  "/slider-1.jpeg",
  "/slider-2.jpeg",
  "/slider-3.jpeg",
  "/slider-4.jpeg",
  "/slider-5.jpeg",
  "/slider-6.jpeg"
];

type HeroSectionProps = {
  mode?: "compact" | "full";
  ctaHref?: string;
};

// Restaurant branding details
const restaurant = {
  name: "Aroma Restaurant",
  tagline: "Fine Dining & Artisan Culinary Experience",
  coverImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1600&q=85",
  description: "Experience exceptional gourmet cuisine, handcrafted beverages, and unforgettable culinary craftsmanship in an atmosphere of refined luxury.",
  openingTime: "08:00 AM",
  closingTime: "11:30 PM",
  address: "450 Grand Avenue, Financial District",
  phone: "+1 (555) 342-7662",
  socialLinks: { 
    instagram: "#", 
    facebook: "#", 
    twitter: "#" 
  }
};

export default function HeroSection({ mode = "compact", ctaHref }: HeroSectionProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { locale, t } = useLanguage();

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % HERO_IMAGES.length);
    }, 5000); // Change image every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const scrollToMenu = () => {
    document.getElementById("menu-explorer")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      className="relative mt-16 md:mt-20 w-full overflow-hidden rounded-b-3xl sm:rounded-b-[2.5rem] h-[28vh] min-h-[200px] sm:min-h-[300px] max-h-[380px] shadow-md"
    >
      {/* Background Image Slider - render active and upcoming slide only */}
      <div className="absolute inset-0 bg-black">
        {HERO_IMAGES.map((src, index) => {
          const nextIndex = (currentImageIndex + 1) % HERO_IMAGES.length;
          if (index !== currentImageIndex && index !== nextIndex) {
            return null;
          }
          return (
            <Image
              key={src}
              src={src}
              alt={`${restaurant.name} Atmosphere ${index + 1}`}
              fill
              priority={index === 0}
              className={`object-cover transition-opacity duration-[1200ms] ease-in-out ${
                index === currentImageIndex ? "opacity-100 scale-105" : "opacity-0 scale-100"
              }`}
              sizes="100vw"
            />
          );
        })}
      </div>

      {/* Balanced dark scrim for photography legibility in both Light and Dark mode */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/45 to-black/75" />
      
      {/* Radial gradient for center focus */}
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(circle at center, transparent 25%, rgba(0,0,0,0.55) 100%)",
        }}
      />

      {/* Main hero content container */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-4 sm:px-6 z-10">
        
        {/* Logo and Name */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="flex flex-col items-center mb-3 sm:mb-4"
        >
          <p className={`text-[10px] sm:text-xs uppercase tracking-[0.25em] text-[#A3E635] font-semibold mb-1 drop-shadow-sm ${locale === "am" ? "font-amharic tracking-normal" : ""}`}>
            {t("hero.welcome_to")}
          </p>
          <h1 className={`text-2xl sm:text-4xl md:text-5xl font-bold text-white tracking-wide text-center drop-shadow-[0_2px_14px_rgba(0,0,0,0.75)] ${locale === "am" ? "font-amharic" : "font-playfair"}`}>
            {t("hero.brand_name")}
          </h1>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center gap-4"
        >
          {ctaHref ? (
            <Link
              href={ctaHref}
              className={`group relative overflow-hidden rounded-full bg-primary text-primary-foreground px-6 sm:px-8 py-2.5 sm:py-3 text-xs sm:text-sm font-bold tracking-wide transition-transform hover:scale-105 active:scale-95 shadow-lg shadow-primary/30 inline-flex items-center justify-center ${locale === "am" ? "font-amharic" : ""}`}
            >
              <span className="relative z-10">{t("hero.view_menu")}</span>
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
            </Link>
          ) : (
            <button
              onClick={scrollToMenu}
              className={`group relative overflow-hidden rounded-full bg-primary text-primary-foreground px-6 sm:px-8 py-2.5 sm:py-3 text-xs sm:text-sm font-bold tracking-wide transition-transform hover:scale-105 active:scale-95 shadow-lg shadow-primary/30 cursor-pointer ${locale === "am" ? "font-amharic" : ""}`}
            >
              <span className="relative z-10">{t("hero.view_menu")}</span>
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
            </button>
          )}
        </motion.div>
      </div>
    </section>
  );
}
