"use client";

import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Minus, Plus, Trash2, ShoppingBag, X, Sparkles, MessageSquare } from "lucide-react";
import { CartItemRecord } from "@/shared/types/app";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { translateCategoryNameToAm, translateItemNameToAm } from "@/shared/i18n/aroma-catalog-am";

type CartProps = {
  items: CartItemRecord[];
  onIncrease: (id: string) => void;
  onDecrease: (id: string) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
  isCheckingOut: boolean;
  canCheckout: boolean;
  tableNumber?: number | null;
  onClose?: () => void;
};

export default function Cart({
  items,
  onIncrease,
  onDecrease,
  onRemove,
  onCheckout,
  isCheckingOut,
  canCheckout,
  tableNumber,
  onClose,
}: CartProps) {
  const { locale, t } = useLanguage();
  const total = items.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const priceUnit = locale === "am" ? "ብር" : "ETB";

  const checkoutLabel = () => {
    if (isCheckingOut) return t("cart.submitting");
    if (tableNumber) return `${t("cart.send_to_kitchen").replace("{table}", String(tableNumber))}`;
    if (canCheckout) return t("cart.place_order");
    return t("cart.sign_in_checkout");
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 pt-5 sm:pt-6 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-primary/12 border border-primary/25">
            <ShoppingBag className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className={`font-bold text-foreground leading-tight font-playfair text-lg ${locale === "am" ? "font-amharic" : ""}`}>
              {t("cart.title")}
            </h2>
            <p className={`text-xs text-muted-foreground ${locale === "am" ? "font-amharic" : ""}`}>
              {itemCount} {itemCount !== 1 ? t("cart.items") : t("cart.item")}{" "}
              {tableNumber ? `• ${t("cart.table")} ${tableNumber}` : ""}
            </p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-xl bg-secondary hover:bg-secondary/80 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
          </button>
        )}
      </div>

      {/* Items List */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 no-scrollbar">
        <AnimatePresence mode="popLayout">
          {items.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-16 text-center"
            >
              <div className="w-16 h-16 rounded-3xl flex items-center justify-center mb-4 bg-primary/10 border border-primary/20">
                <ShoppingBag className="w-7 h-7 text-primary/60" />
              </div>
              <p className={`text-foreground text-sm font-semibold ${locale === "am" ? "font-amharic" : ""}`}>{t("cart.empty")}</p>
              <p className={`text-muted-foreground text-xs mt-1 ${locale === "am" ? "font-amharic" : ""}`}>{t("cart.empty_sub")}</p>
            </motion.div>
          ) : (
            items.map((item) => {
              const lineUnitPrice = item.price;
              const lineTotal = lineUnitPrice * item.quantity;

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex items-start gap-3 p-3.5 rounded-2xl bg-background/60 border border-border"
                >
                  {/* Image */}
                  <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden flex-shrink-0 mt-0.5 bg-secondary">
                    <Image
                      src={item.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80"}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {locale === "am" ? translateItemNameToAm(item.name, item.nameAm) : item.name}
                    </p>
                    <p className="text-[11px] font-medium text-primary mb-1.5">
                      {locale === "am" ? translateCategoryNameToAm(item.category, item.categoryAm) : item.category}
                    </p>

                    {/* Notes */}
                    {item.notes && (
                      <p className="text-[11px] text-muted-foreground italic mb-2 flex items-center gap-1">
                        <MessageSquare className="w-3 h-3 text-muted-foreground shrink-0" /> &ldquo;{item.notes}&rdquo;
                      </p>
                    )}

                    {/* Qty controls */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onDecrease(item.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-xl bg-card border border-border hover:border-primary/40 hover:bg-primary/10 hover:text-primary text-muted-foreground active:scale-95 transition-all cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-bold text-foreground w-5 text-center tabular-nums">{item.quantity}</span>
                      <button
                        onClick={() => onIncrease(item.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-xl bg-card border border-border hover:border-primary/40 hover:bg-primary/10 hover:text-primary text-muted-foreground active:scale-95 transition-all cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Price + remove */}
                  <div className="flex flex-col items-end justify-between h-full gap-3 flex-shrink-0">
                    <span className="text-sm font-bold text-primary font-mono tabular-nums whitespace-nowrap">
                      {lineTotal.toFixed(2)} {priceUnit}
                    </span>
                    <button
                      onClick={() => onRemove(item.id)}
                      className="w-8 h-8 flex items-center justify-center rounded-xl text-muted-foreground hover:bg-destructive/15 hover:text-destructive transition-all cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      {items.length > 0 && (
        <div className="px-5 pt-4 pb-6 border-t border-border bg-secondary/35">
          {/* Subtotal row */}
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs text-muted-foreground ${locale === "am" ? "font-amharic" : ""}`}>{t("cart.subtotal")}</span>
            <span className="text-sm font-semibold text-foreground/85 font-mono tabular-nums">
              {total.toFixed(2)} {priceUnit}
            </span>
          </div>
          <div className="flex items-center justify-between mb-1">
            <span className={`text-xs text-muted-foreground ${locale === "am" ? "font-amharic" : ""}`}>{t("cart.service_charge")}</span>
            <span className={`text-xs text-muted-foreground ${locale === "am" ? "font-amharic" : ""}`}>{t("cart.included")}</span>
          </div>

          <div className="flex items-center justify-between py-3 my-3 border-t border-border">
            <span className={`font-bold text-foreground ${locale === "am" ? "font-amharic" : ""}`}>{t("cart.total_amount")}</span>
            <span className="font-black text-xl text-primary font-mono tabular-nums">
              {total.toFixed(2)} {priceUnit}
            </span>
          </div>

          {/* Checkout button */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={onCheckout}
            disabled={!canCheckout || isCheckingOut}
            className={`w-full py-4 rounded-2xl text-sm font-extrabold tracking-wide uppercase transition-all flex items-center justify-center gap-2 ${
              locale === "am" ? "font-amharic normal-case tracking-normal" : ""
            } ${
              canCheckout
                ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-md shadow-primary/25 cursor-pointer disabled:opacity-50"
                : "bg-secondary text-muted-foreground border border-border cursor-not-allowed"
            }`}
          >
            <Sparkles className="w-4 h-4 flex-shrink-0" />
            {checkoutLabel()}
          </motion.button>
        </div>
      )}
    </div>
  );
}
