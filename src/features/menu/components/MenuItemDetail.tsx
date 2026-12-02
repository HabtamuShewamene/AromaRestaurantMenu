"use client";

import { useEffect, useState, useRef } from "react";
import { X, Plus, Minus, ShoppingBag, Check } from "lucide-react";
import Image from "next/image";
import { MenuItemRecord } from "@/shared/types/app";
import { useCart } from "@/components/providers/CartProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { isDirectCdnImage, optimizeImageUrl } from "@/shared/utils/optimizeImageUrl";

type MenuItemDetailProps = {
  item: MenuItemRecord;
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

  return (
    <div 
      className="fixed inset-0 z-[70] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 transition-all duration-300"
      onClick={handleBackdropClick}
    >
      <div 
        ref={modalRef}
        tabIndex={-1}
        className={`relative flex flex-col w-full max-w-xl max-h-[85vh] overflow-hidden rounded-[2rem] sm:rounded-3xl bg-card shadow-2xl border border-border outline-none ${locale === "am" ? "font-amharic" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* Edge-to-edge Image Header */}
        <div className="relative h-48 sm:h-64 w-full flex-shrink-0">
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
            className="absolute top-4 right-4 sm:top-5 sm:right-5 z-30 rounded-full bg-background/40 backdrop-blur-md p-2.5 text-foreground/90 hover:bg-background/60 hover:text-foreground hover:scale-105 active:scale-95 transition-all shadow-lg border border-border"
            aria-label="Close details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-5 sm:p-7 space-y-7 -mt-6 sm:-mt-10 relative z-20 pb-8 sm:pb-10">
          
          {/* Title and Pricing */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4">
              <div>
                <p className="text-[10px] sm:text-xs uppercase tracking-[0.25em] text-primary font-bold mb-1.5">{categoryName}</p>
                <h2 id="modal-title" className={`text-lg sm:text-2xl font-bold text-foreground leading-tight line-clamp-3 ${locale === "am" ? "font-amharic" : "font-playfair"}`}>{itemName}</h2>
              </div>
              <p className="text-xl sm:text-3xl font-bold text-primary font-playfair whitespace-nowrap">{item.price.toFixed(2)} {priceUnit}</p>
            </div>
            
            {/* Rating Summary & Badges */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex items-center gap-1 bg-foreground/5 px-2.5 py-1 rounded-lg border border-border w-fit shadow-inner">
                <span className="text-primary text-sm leading-none">★</span>
                <span className="text-foreground text-sm font-bold leading-none">4.8</span>
                <span className="text-muted-foreground text-xs ml-0.5 leading-none">(24)</span>
              </div>

              <span
                className={`rounded-full px-3 py-1 font-bold text-[10px] sm:text-xs uppercase tracking-wider ${
                  item.isAvailable
                    ? "bg-green-500/15 text-green-400 border border-green-500/30"
                    : "bg-red-500/15 text-red-400 border border-red-500/30"
                }`}
              >
                {item.isAvailable ? t("menu.in_stock") : t("menu.sold_out")}
              </span>
              
              {/* Allergen Tags */}
              {item.allergens?.map((alg, i) => (
                <span key={i} className="rounded-full px-3 py-1 font-bold text-[10px] sm:text-xs uppercase tracking-wider bg-orange-500/10 text-orange-400 border border-orange-500/20">
                  {alg}
                </span>
              ))}
            </div>

            <p className={`text-muted-foreground text-sm leading-relaxed mt-2 ${locale === "am" ? "font-amharic" : ""}`}>{itemDescription}</p>
          </div>

          {/* Special Instructions */}
          <div className="pt-4 border-t border-border space-y-3">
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
              className={`w-full bg-background border border-border rounded-xl px-4 py-3.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors resize-none h-24 shadow-xs ${locale === "am" ? "font-amharic" : ""}`}
            />
          </div>
        </div>

        {/* Sticky Glassmorphism Footer */}
        <div className="flex-shrink-0 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-primary/20 bg-card/95 backdrop-blur-xl px-5 sm:px-7 py-4 pb-8 sm:pb-5 sm:py-5 z-30 relative">
          
          {/* Quantity Controls */}
          <div className="flex items-center justify-between w-full sm:w-auto bg-card p-1.5 rounded-2xl border border-border shadow-inner">
            <button
              type="button"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-12 h-12 sm:w-10 sm:h-10 rounded-xl bg-card flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
              aria-label="Decrease quantity"
            >
              <Minus className="w-5 h-5 sm:w-4 sm:h-4" />
            </button>
            <span className="w-12 sm:w-10 text-center font-bold text-foreground text-lg sm:text-base">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity(quantity + 1)}
              className="w-12 h-12 sm:w-10 sm:h-10 rounded-xl bg-card flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
              aria-label="Increase quantity"
            >
              <Plus className="w-5 h-5 sm:w-4 sm:h-4" />
            </button>
          </div>

          {/* Add to Cart Button */}
          <button
            type="button"
            disabled={!canAddToCart}
            onClick={handleAddToCart}
            className={`w-full sm:flex-1 sm:min-w-[240px] flex items-center justify-center gap-2 py-4 sm:py-3.5 px-6 rounded-2xl font-bold text-base sm:text-sm transition-all shadow-md cursor-pointer ${
              !item.isAvailable
                ? "bg-secondary text-muted-foreground cursor-not-allowed"
                : justAdded
                ? "bg-primary text-primary-foreground shadow-[0_0_20px_rgba(78,155,38,0.4)] scale-[1.02]"
                : "bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] shadow-md"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-5 h-5 sm:w-4 sm:h-4 stroke-[2.5]" />
                <span className={locale === "am" ? "font-amharic" : ""}>{t("menu.added")} ({totalPrice.toFixed(2)} {priceUnit})</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-5 h-5 sm:w-4 sm:h-4" />
                <span className={locale === "am" ? "font-amharic" : ""}>{t("menu.add_to_cart")} • {totalPrice.toFixed(2)} {priceUnit}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
