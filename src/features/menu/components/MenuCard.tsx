"use client";

import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Plus, Check, Play, ExternalLink } from "lucide-react";
import { useState, useRef, useCallback } from "react";
import { MenuItemRecord } from "@/shared/types/app";
import { useCart } from "@/components/providers/CartProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { isDirectCdnImage, optimizeImageUrl } from "@/shared/utils/optimizeImageUrl";

type MenuCardProps = {
  item: MenuItemRecord & { averageRating?: number; totalReviews?: number };
  onViewDetails?: (item: MenuItemRecord) => void;
  index?: number;
};

function getTikTokVideoId(url: string | null | undefined): string | null {
  if (!url) return null;
  const m = url.match(/\/video\/(\d+)/);
  return m ? m[1] : null;
}

function isPhotoPost(url: string | null | undefined): boolean {
  return !!url && url.includes("/photo/");
}

export default function MenuCard({ item, onViewDetails, index = 0 }: MenuCardProps) {
  const { addToCart } = useCart();
  const { locale, t } = useLanguage();
  const [justAdded, setJustAdded] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const rating = item.averageRating || 0;
  const reviewCount = item.totalReviews || 0;
  // Fallback: if Amharic missing, show English
  const categoryName = typeof item.category === "string" 
    ? item.category 
    : (locale === "am" && item.category.nameAm ? item.category.nameAm : item.category.name);
    
  const itemName = locale === "am" && item.nameAm ? item.nameAm : item.name;
  const itemDescription = locale === "am" && item.descriptionAm ? item.descriptionAm : item.description;

  const tiktokId = getTikTokVideoId(item.videoUrl);
  const isPhoto = isPhotoPost(item.videoUrl);
  const hasVideo = !!tiktokId && !isPhoto;

  const handleMouseEnter = useCallback(() => {
    if (!hasVideo) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setShowVideo(true), 400);
  }, [hasVideo]);

  const handleMouseLeave = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setShowVideo(false);
    setVideoLoaded(false);
  }, []);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!item.isAvailable) return;
    addToCart(item, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const imageUrl = optimizeImageUrl(item.image, 700);
  const directCdn = isDirectCdnImage(imageUrl);

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      whileHover={{ y: -3 }}
      onClick={() => onViewDetails?.(item)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`group relative cursor-pointer overflow-hidden rounded-2xl sm:rounded-[1.75rem] flex flex-row sm:flex-col h-full bg-card border border-border shadow-xs hover:border-primary/40 hover:shadow-lg transition-all duration-300 ${locale === "am" ? "font-amharic" : ""}`}
    >
      <div className="relative w-[112px] min-h-[128px] sm:min-h-0 sm:w-full sm:h-44 md:h-48 shrink-0 overflow-hidden bg-secondary">
        <Image
          src={imageUrl}
          alt={itemName}
          fill
          unoptimized={directCdn}
          priority={index < 4}
          loading={index < 4 ? "eager" : "lazy"}
          sizes="(max-width: 640px) 120px, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          style={{ opacity: showVideo && videoLoaded ? 0 : 1, transition: "opacity 0.4s ease" }}
        />

        <AnimatePresence>
          {showVideo && tiktokId && (
            <motion.div
              key="video"
              initial={{ opacity: 0 }}
              animate={{ opacity: videoLoaded ? 1 : 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="absolute inset-0 z-10"
              onClick={(e) => e.stopPropagation()}
            >
              <video
                src={`/api/video?id=${tiktokId}`}
                className="w-full h-full object-cover"
                autoPlay
                muted
                loop
                playsInline
                onLoadedData={() => setVideoLoaded(true)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {showVideo && !videoLoaded && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/60">
            <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          </div>
        )}

        <div
          className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent pointer-events-none"
          style={{ zIndex: showVideo && videoLoaded ? 0 : 2 }}
        />

        {item.videoUrl && !showVideo && (
          <div
            className="absolute bottom-2 right-2 z-10 flex items-center gap-1 p-1.5 sm:px-2 sm:py-0.5 rounded-full md:opacity-0 md:group-hover:opacity-100 opacity-100 transition-opacity duration-300"
            style={{ background: "rgba(0,0,0,0.72)", border: "1px solid rgba(255,255,255,0.18)", backdropFilter: "blur(8px)" }}
          >
            {hasVideo ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowVideo(true);
                }}
                className="flex items-center gap-1"
                aria-label={t("menu.watch")}
              >
                <Play className="w-3 h-3 sm:w-2.5 sm:h-2.5 fill-white text-white" />
                <span className="hidden sm:inline text-[9px] font-bold text-white">{t("menu.watch")}</span>
              </button>
            ) : (
              <a
                href={item.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1"
                aria-label="TikTok"
              >
                <ExternalLink className="w-3 h-3 sm:w-2.5 sm:h-2.5 text-white" />
                <span className="hidden sm:inline text-[9px] font-bold text-white">TikTok</span>
              </a>
            )}
          </div>
        )}

        {showVideo && videoLoaded && (
          <div
            className="absolute bottom-2 right-2 z-20 flex items-center gap-1.5 px-2 py-0.5 rounded-full"
            style={{ background: "rgba(0,0,0,0.75)", border: "1px solid rgba(255,255,255,0.15)", backdropFilter: "blur(8px)" }}
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="white">
              <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.5a8.19 8.19 0 004.79 1.52V6.56a4.85 4.85 0 01-1.02.13z"/>
            </svg>
            <span className="text-[9px] font-bold text-white">Live</span>
          </div>
        )}

        {/* Desktop Price Overlay (hidden on mobile where price sits cleanly in the footer) */}
        <div
          className="hidden sm:block absolute top-3 right-3 px-3 py-1 rounded-full text-sm font-bold text-primary font-mono shadow-md z-20 bg-card/90 backdrop-blur-md border border-border"
        >
          {item.price.toFixed(0)} {locale === "am" ? "ብር" : "Birr"}
        </div>

        {/* Status / Chef Badge */}
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex items-center gap-1 flex-wrap max-w-[85%] sm:max-w-[65%] z-20">
          <span
            className={`px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm ${
              item.isAvailable
                ? "hidden sm:inline-block bg-black/55 text-[#A3E635] border border-white/15"
                : "bg-red-600/90 text-white border border-red-400/40"
            }`}
          >
            {item.isAvailable ? t("menu.available") : t("menu.sold_out")}
          </span>
          {item.isFeatured && (
            <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold bg-black/65 text-[#A3E635] border border-white/15 backdrop-blur-sm">
              {t("menu.chef_pick")}
            </span>
          )}
        </div>

        {/* Desktop Photo Rating Pill */}
        {reviewCount > 0 && (
          <div
            className="hidden sm:flex absolute bottom-2 left-2 items-center gap-1 px-2 py-0.5 rounded-full z-20 bg-card/90 backdrop-blur-md border border-border shadow-xs"
          >
            <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-500" />
            <span className="text-[10px] font-bold text-foreground">{rating.toFixed(1)}</span>
            <span className="text-[9px] text-muted-foreground">({reviewCount})</span>
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 min-w-0 p-3 sm:p-4 sm:pt-3.5 justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <p className={`text-[11px] sm:text-[10px] uppercase text-primary font-semibold truncate ${locale === "am" ? "font-amharic tracking-normal" : "tracking-[0.12em]"}`}>
              {categoryName}
            </p>
            {reviewCount > 0 && (
              <span className="sm:hidden inline-flex items-center gap-1 text-[11px] font-bold text-foreground shrink-0">
                <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                {rating.toFixed(1)}
              </span>
            )}
          </div>
          <h3 className={`font-bold sm:font-semibold text-foreground text-[15px] sm:text-base leading-snug mb-1 line-clamp-2 sm:line-clamp-1 group-hover:text-primary transition-colors ${locale === "am" ? "font-amharic" : "font-playfair"}`}>
            {itemName}
          </h3>
          {itemDescription && (
            <p className={`text-xs text-muted-foreground leading-relaxed line-clamp-2 mb-2.5 sm:mb-4 ${locale === "am" ? "font-amharic" : ""}`}>
              {itemDescription}
            </p>
          )}
        </div>

        <div className="mt-auto pt-2 sm:pt-3 border-t border-border/80 flex items-center justify-between gap-2">
          <span className="sm:hidden text-[15px] font-extrabold text-primary font-mono whitespace-nowrap">
            {item.price.toFixed(0)} {locale === "am" ? "ብር" : "Birr"}
          </span>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onViewDetails?.(item); }}
            className={`hidden sm:inline-flex text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors uppercase tracking-wider py-1 px-2 rounded hover:bg-foreground/5 cursor-pointer ${locale === "am" ? "font-amharic normal-case tracking-normal" : ""}`}
          >
            {t("menu.view_details")}
          </button>
          <button
            type="button"
            disabled={!item.isAvailable}
            onClick={handleAddToCart}
            className={`flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold shrink-0 whitespace-nowrap transition-all ${!item.isAvailable ? "bg-secondary text-muted-foreground cursor-not-allowed" : justAdded ? "bg-green-500 text-primary-foreground shadow-[0_0_12px_rgba(34,197,94,0.4)]" : "bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-[1.03] active:scale-95 shadow-sm cursor-pointer"}`}
          >
            {justAdded ? (
              <><Check className="w-3.5 h-3.5 stroke-[2.5]" /><span className={locale === "am" ? "font-amharic" : ""}>{t("menu.added")}</span></>
            ) : (
              <><Plus className="w-3.5 h-3.5 stroke-[2.5]" /><span className={locale === "am" ? "font-amharic" : ""}>{t("menu.add_to_cart")}</span></>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
