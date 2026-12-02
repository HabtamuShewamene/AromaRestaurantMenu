"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  ChefHat,
  Bell,
  UtensilsCrossed,
  Sparkles,
  ArrowLeft,
  XCircle,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { OrderRecord, OrderStatus } from "@/shared/types/app";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { translateItemNameToAm } from "@/shared/i18n/aroma-catalog-am";

type OrderStage = { status: OrderStatus; labelKey: string; descKey: string; icon: React.ElementType };

const ORDER_STAGES: OrderStage[] = [
  { status: "NEW",       labelKey: "order.stages.new_label",       descKey: "order.stages.new_desc",       icon: Clock },
  { status: "CONFIRMED", labelKey: "order.stages.confirmed_label", descKey: "order.stages.confirmed_desc", icon: CheckCircle2 },
  { status: "PREPARING", labelKey: "order.stages.preparing_label", descKey: "order.stages.preparing_desc", icon: ChefHat },
  { status: "READY",     labelKey: "order.stages.ready_label",     descKey: "order.stages.ready_desc",     icon: Bell },
  { status: "SERVED",    labelKey: "order.stages.served_label",    descKey: "order.stages.served_desc",    icon: UtensilsCrossed },
  { status: "COMPLETED", labelKey: "order.stages.completed_label", descKey: "order.stages.completed_desc", icon: Sparkles },
];

function getStageIndex(status: string) {
  const norm = status.toUpperCase();
  if (norm === "PENDING" || norm === "NEW") return 0;
  if (norm === "CONFIRMED") return 1;
  if (norm === "PREPARING") return 2;
  if (norm === "READY") return 3;
  if (norm === "SERVED") return 4;
  if (norm === "COMPLETED") return 5;
  return 0;
}

export default function OrderStatusView({ initialOrder }: { initialOrder: OrderRecord }) {
  const [order, setOrder] = useState<OrderRecord>(initialOrder);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { locale, t } = useLanguage();

  // Poll order status every 5 seconds while active & visible
  useEffect(() => {
    const upperStatus = order.status.toUpperCase();
    if (upperStatus === "COMPLETED" || upperStatus === "CANCELLED") {
      return;
    }

    const syncOrder = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        setIsRefreshing(true);
        const res = await fetch(`/api/orders/${order.id}`);
        if (res.ok) {
          const latest: OrderRecord = await res.json();
          if (latest && latest.id === order.id) {
            setOrder(latest);
          }
        }
      } catch (err) {
        console.error("Failed to poll order status:", err);
      } finally {
        setIsRefreshing(false);
      }
    };

    const interval = setInterval(() => {
      void syncOrder();
    }, 5000);
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void syncOrder();
      }
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [order.id, order.status]);

  const isCancelled = order.status.toUpperCase() === "CANCELLED";
  const currentStageIdx = getStageIndex(order.status);
  const orderRef = order.id.slice(-6).toUpperCase();
  const priceUnit = locale === "am" ? "ብር" : "ETB";

  const heroTitle = () => {
    if (isCancelled) return t("order.cancelled");
    if (order.status.toUpperCase() === "COMPLETED") return t("order.completed");
    return t("order.preparing");
  };

  const tableSubtitle = order.tableNumber
    ? t("order.table_dine_in").replace("{table}", String(order.tableNumber))
    : t("order.takeaway");

  return (
    <div className={`max-w-3xl mx-auto px-4 py-8 space-y-8 ${locale === "am" ? "font-amharic" : ""}`}>
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href={order.tableNumber ? `/table/${order.tableNumber}` : "/menu"}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t("order.back_to_menu")}</span>
        </Link>
        {isRefreshing && (
          <span className="text-[11px] text-muted-foreground flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
            {t("order.live_sync")}
          </span>
        )}
      </div>

      {/* Hero Header */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl text-center space-y-3 relative overflow-hidden border border-border shadow-2xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-wider">
          {t("order.number")}{orderRef}
        </div>
        <h1 className={`text-3xl sm:text-4xl font-bold text-foreground ${locale === "am" ? "font-amharic" : "font-playfair"}`}>
          {heroTitle()}
        </h1>
        <p className="text-muted-foreground text-sm max-w-md mx-auto leading-relaxed">
          {tableSubtitle}
        </p>
      </div>

      {/* Lifecycle Progress Bar */}
      {!isCancelled ? (
        <div className="p-6 rounded-3xl bg-card border border-border space-y-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {t("order.live_progress")}
          </h2>

          <div className="space-y-4">
            {ORDER_STAGES.map((stage, idx) => {
              const isPast = idx < currentStageIdx;
              const isCurrent = idx === currentStageIdx;
              const Icon = stage.icon;

              return (
                <div
                  key={stage.status}
                  className={`flex items-start gap-4 p-3.5 rounded-2xl transition-all ${
                    isCurrent
                      ? "bg-primary/10 border border-primary/30 shadow-sm"
                      : isPast
                      ? "opacity-60 bg-card/40"
                      : "opacity-30 bg-card/20"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                      isCurrent
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : isPast
                        ? "bg-green-500/20 text-green-600 dark:text-green-400 border border-green-500/40"
                        : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3
                        className={`text-sm font-bold ${
                          isCurrent ? "text-primary" : isPast ? "text-foreground" : "text-muted-foreground"
                        }`}
                      >
                        {t(stage.labelKey)}
                      </h3>
                      {isCurrent && (
                        <span className="text-[10px] uppercase tracking-wider font-bold text-primary animate-pulse">
                          {t("order.active_stage")}
                        </span>
                      )}
                      {isPast && (
                        <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{t(stage.descKey)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-3xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-400">
          <XCircle className="w-6 h-6 flex-shrink-0" />
          <p className="text-sm font-medium">{t("order.cancelled_notice")}</p>
        </div>
      )}

      {/* Order Summary Breakdown */}
      <div className="p-6 rounded-3xl bg-card border border-border space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t("order.ordered_items")}
        </h2>

        <div className="divide-y divide-white/5">
          {order.items.map((item, idx) => (
            <div key={idx} className="py-3 flex items-start justify-between gap-4 text-sm">
              <div className="space-y-1">
                <p className="font-semibold text-foreground">
                  <span className="text-primary mr-2">{item.quantity}x</span>
                  {locale === "am" ? translateItemNameToAm(item.name, item.nameAm) : item.name}
                </p>

                {item.notes && (
                  <p className="text-xs text-muted-foreground italic ml-6">"{item.notes}"</p>
                )}
              </div>
              <span className="font-mono text-muted-foreground font-medium">
                {item.price * item.quantity > 0 ? `${(item.price * item.quantity).toFixed(2)} ${priceUnit}` : t("order.free")}
              </span>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-border flex items-center justify-between">
          <span className="font-bold text-foreground text-base">{t("order.total")}</span>
          <span className="font-mono font-bold text-xl text-primary font-playfair">
            {order.totalAmount.toFixed(2)} {priceUnit}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <Link
          href={order.tableNumber ? `/table/${order.tableNumber}` : "/menu"}
          className="flex-1 py-3.5 px-6 rounded-2xl bg-primary text-primary-foreground font-bold text-sm text-center hover:bg-primary transition-all flex items-center justify-center gap-2"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>{t("order.add_more")}</span>
        </Link>
      </div>
    </div>
  );
}
