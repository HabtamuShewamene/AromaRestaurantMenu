"use client";

import { useEffect, useState, useRef } from "react";
import { X, Plus, Minus, ShoppingBag, Check } from "lucide-react";
import Image from "next/image";
import { MenuItemRecord } from "@/shared/types/app";
import { useCart } from "@/components/providers/CartProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { isDirectCdnImage, optimizeImageUrl } from "@/shared/utils/optimizeImageUrl";

type MenuItemDetailProps = {
  item: MenuItemRecord & { averageRating?: number; totalReviews?: number };
  onClose: () => void;
};

export default function MenuItemDetail({ item, onClose }: MenuItemDetailProps) {
  const { addToCart } = useCart();
  const { locale, t } = useLanguage();
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [justAdded, setJustAdded] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    
    if (modalRef.current) {
      modalRef.current.focus();
    }

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Fallback to English if no Amharic translation
  const categoryName = typeof item.category === "string" 
    ? item.category 
    : (locale === "am" && item.category.nameAm ? item.category.nameAm : item.category.name);
    
  const itemName = locale === "am" && item.nameAm ? item.nameAm : item.name;
  const itemDescription = locale === "am" && item.descriptionAm ? item.descriptionAm : item.description;

  const totalPrice = item.price * quantity;

  const canAddToCart = item.isAvailable;

  const handleAddToCart = () => {
    if (!canAddToCart) return;
    addToCart(item, quantity, notes.trim());
    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
      onClose();
    }, 1200);
  };

  const priceUnit = locale === "am" ? "ብር" : "ETB";
  const rating = item.averageRating || 0;
  const reviewCount = item.totalReviews || 0;

  return (
    <div 
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4 transition-all duration-300"
      onClick={handleBackdropClick}
    >
      <div 
        ref={modalRef}
        tabIndex={-1}
        className={`relative flex flex-col w-full max-w-xl max-h-[92dvh] sm:max-h-[85vh] overflow-hidden rounded-t-3xl sm:rounded-3xl bg-card shadow-2xl border border-border outline-none ${locale === "am" ? "font-amharic" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* Edge-to-edge Image Header */}
        <div className="relative h-44 sm:h-64 w-full flex-shrink-0">
          <Image
            src={optimizeImageUrl(item.image, 900)}
            alt={itemName}
            fill
            unoptimized={isDirectCdnImage(item.image)}
            priority
            sizes="(max-width: 768px) 100vw, 800px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />
          
          <button
            onClick={onClose}
            className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 z-30 rounded-full bg-background/60 backdrop-blur-md p-2 text-foreground hover:bg-background/80 hover:scale-105 active:scale-95 transition-all shadow-lg border border-border"
            aria-label="Close details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-7 space-y-5 sm:space-y-6 -mt-5 sm:-mt-10 relative z-20 pb-6 sm:pb-8">
          
          {/* Title and Pricing */}
          <div className="space-y-2.5 sm:space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className={`text-[10px] sm:text-xs uppercase text-primary font-bold mb-1 ${locale === "am" ? "font-amharic tracking-normal" : "tracking-[0.22em]"}`}>{categoryName}</p>
                <h2 id="modal-title" className={`text-lg sm:text-2xl font-bold text-foreground leading-tight line-clamp-3 ${locale === "am" ? "font-amharic" : "font-playfair"}`}>{itemName}</h2>
              </div>
              <p className="text-lg sm:text-3xl font-bold text-primary font-playfair whitespace-nowrap shrink-0">{item.price.toFixed(0)} {priceUnit}</p>
            </div>
            
            {/* Rating Summary & Badges */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-0.5">
              {reviewCount > 0 && (
                <div className="flex items-center gap-1 bg-foreground/5 px-2.5 py-1 rounded-lg border border-border w-fit shadow-inner">
                  <span className="text-primary text-sm leading-none">★</span>
                  <span className="text-foreground text-sm font-bold leading-none">{rating.toFixed(1)}</span>
                  <span className="text-muted-foreground text-xs ml-0.5 leading-none">({reviewCount})</span>
                </div>
              )}

              <span
                className={`rounded-full px-3 py-1 font-bold text-[10px] sm:text-xs uppercase tracking-wider ${
                  item.isAvailable
                    ? "bg-green-500/15 text-green-600 dark:text-green-400 border border-green-500/30"
                    : "bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30"
                }`}
              >
                {item.isAvailable ? t("menu.in_stock") : t("menu.sold_out")}
              </span>
              
              {/* Allergen Tags */}
              {item.allergens?.map((alg, i) => (
                <span key={i} className="rounded-full px-3 py-1 font-bold text-[10px] sm:text-xs uppercase tracking-wider bg-orange-500/10 text-orange-500 dark:text-orange-400 border border-orange-500/20">
                  {alg}
                </span>
              ))}
            </div>

            <p className={`text-muted-foreground text-sm leading-relaxed mt-1 ${locale === "am" ? "font-amharic" : ""}`}>{itemDescription}</p>
          </div>

          {/* Special Instructions */}
          <div className="pt-4 border-t border-border space-y-2.5">
            <div className="flex items-center justify-between">
              <label htmlFor="special-instructions" className={`text-xs font-bold text-muted-foreground uppercase tracking-wider ${locale === "am" ? "font-amharic normal-case tracking-normal" : ""}`}>
                {t("menu.special_instructions")}
              </label>
              <span className={`text-[10px] font-bold tracking-wider ${notes.length > 130 ? 'text-red-400' : 'text-muted-foreground'}`}>
                {notes.length}/150
              </span>
            </div>
            <textarea
              id="special-instructions"
              value={notes}
              maxLength={150}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t("menu.instructions_placeholder")}
              className={`w-full bg-background border border-border rounded-xl px-3.5 py-3 text-base sm:text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors resize-none h-20 sm:h-24 shadow-xs ${locale === "am" ? "font-amharic" : ""}`}
            />
          </div>
        </div>

        {/* Sticky Glassmorphism Footer */}
        <div className="flex-shrink-0 flex flex-row items-center justify-between gap-3 border-t border-primary/20 bg-card/95 backdrop-blur-xl px-4 sm:px-7 py-3.5 sm:py-5 safe-bottom z-30 relative">
          
          {/* Quantity Controls */}
          <div className="flex items-center justify-between bg-secondary/60 p-1 rounded-2xl border border-border shrink-0">
            <button
              type="button"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-10 h-10 rounded-xl bg-card flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
              aria-label="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-9 text-center font-bold text-foreground text-base tabular-nums">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity(quantity + 1)}
              className="w-10 h-10 rounded-xl bg-card flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
              aria-label="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Add to Cart Button */}
          <button
            type="button"
            disabled={!canAddToCart}
            onClick={handleAddToCart}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-4 sm:px-6 rounded-2xl font-bold text-sm transition-all shadow-md cursor-pointer whitespace-nowrap ${
              !item.isAvailable
                ? "bg-secondary text-muted-foreground cursor-not-allowed"
                : justAdded
                ? "bg-primary text-primary-foreground shadow-[0_0_20px_rgba(78,155,38,0.4)] scale-[1.02]"
                : "bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] shadow-md"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4 stroke-[2.5] shrink-0" />
                <span className={locale === "am" ? "font-amharic" : ""}>{t("menu.added")} ({totalPrice.toFixed(0)} {priceUnit})</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span className={locale === "am" ? "font-amharic" : ""}>{t("menu.add_to_cart")} • {totalPrice.toFixed(0)} {priceUnit}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
