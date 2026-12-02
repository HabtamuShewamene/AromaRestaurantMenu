"use client";

import Link from "next/link";
import { OrderRecord, OrderStatus } from "@/shared/types/app";
import {
  Utensils,
  ShoppingBag,
  MessageSquare,
  Clock,
  Phone,
  CheckCircle,
  ChefHat,
  CheckCheck,
  User,
  ChevronDown,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { translateItemNameToAm } from "@/shared/i18n/aroma-catalog-am";

type OrderCardProps = {
  order: OrderRecord;
  onUpdateStatus?: (id: string, status: OrderStatus) => void;
  localize?: boolean;
  detailHref?: string;
};

const STATUS_LIST: OrderStatus[] = [
  "NEW",
  "PREPARING",
  "READY",
  "SERVED",
  "COMPLETED",
  "CANCELLED",
];

type StatusStyle = {
  accentBar: string;
  badge: string;
  dot: string;
};

const STATUS_STYLES: Record<string, StatusStyle> = {
  NEW: {
    accentBar: "bg-amber-500",
    badge: "bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/30",
    dot: "bg-amber-500",
  },
  PENDING: {
    accentBar: "bg-amber-500",
    badge: "bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/30",
    dot: "bg-amber-500",
  },
  CONFIRMED: {
    accentBar: "bg-amber-500",
    badge: "bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/30",
    dot: "bg-amber-500",
  },
  PREPARING: {
    accentBar: "bg-blue-500",
    badge: "bg-blue-500/12 text-blue-600 dark:text-blue-400 border-blue-500/30",
    dot: "bg-blue-500",
  },
  READY: {
    accentBar: "bg-primary",
    badge: "bg-primary/15 text-primary border-primary/35",
    dot: "bg-primary",
  },
  SERVED: {
    accentBar: "bg-purple-500",
    badge: "bg-purple-500/12 text-purple-600 dark:text-purple-400 border-purple-500/30",
    dot: "bg-purple-500",
  },
  COMPLETED: {
    accentBar: "bg-emerald-500",
    badge: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    dot: "bg-emerald-500",
  },
  CANCELLED: {
    accentBar: "bg-destructive",
    badge: "bg-destructive/12 text-destructive border-destructive/30",
    dot: "bg-destructive",
  },
};

const NEXT_STAGE_MAP: Record<
  string,
  { nextStatus: OrderStatus; label: string; icon: typeof ChefHat }
> = {
  NEW: { nextStatus: "PREPARING", label: "Start Preparing", icon: ChefHat },
  PENDING: { nextStatus: "PREPARING", label: "Start Preparing", icon: ChefHat },
  CONFIRMED: { nextStatus: "PREPARING", label: "Start Preparing", icon: ChefHat },
  PREPARING: { nextStatus: "READY", label: "Mark Ready", icon: CheckCircle },
  READY: { nextStatus: "SERVED", label: "Mark Served", icon: CheckCheck },
  SERVED: { nextStatus: "COMPLETED", label: "Complete Order", icon: CheckCheck },
};

function formatOrderTimestamp(
  createdAt: string,
  todayLabel: string
): { time: string; day: string } {
  const date = new Date(createdAt);
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  return {
    time: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    day: isToday
      ? todayLabel
      : date.toLocaleDateString([], { month: "short", day: "numeric" }),
  };
}

export default function OrderCard({
  order,
  onUpdateStatus,
  localize = false,
  detailHref,
}: OrderCardProps) {
  const { locale, t } = useLanguage();
  const useAm = localize && locale === "am";

  const normStatus = order.status.toUpperCase() as OrderStatus;
  const style = STATUS_STYLES[normStatus] ?? {
    accentBar: "bg-border",
    badge: "bg-secondary text-muted-foreground border-border",
    dot: "bg-muted-foreground",
  };
  const nextStage = NEXT_STAGE_MAP[normStatus] ?? null;
  const { time, day } = formatOrderTimestamp(
    order.createdAt,
    useAm ? t("order.card.today") : "Today"
  );
  const totalItemsCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const currency = useAm ? "ብር" : "ETB";
  const statusDisplay = useAm
    ? t(`order.status.${normStatus}`) === `order.status.${normStatus}`
      ? normStatus
      : t(`order.status.${normStatus}`)
    : normStatus;

  return (
    <article
      className={`bg-card rounded-3xl border border-border overflow-hidden flex flex-col justify-between shadow-xs hover:border-primary/40 hover:shadow-md transition-all ${
        useAm ? "font-amharic" : ""
      }`}
    >
      {/* Branded Status Accent Bar */}
      <div className={`h-1.5 w-full ${style.accentBar}`} />

      {/* ── Ticket Header ── */}
      <div className="px-5 pt-4 pb-3.5 border-b border-border space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm font-black text-foreground font-mono tracking-wider">
              #{order.id.slice(0, 6).toUpperCase()}
            </span>

            {order.tableNumber ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/12 border border-primary/25 text-primary text-[11px] font-bold whitespace-nowrap">
                <Utensils className="w-3 h-3" />
                {useAm ? `${t("cart.table")} ${order.tableNumber}` : `Table ${order.tableNumber}`}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary border border-border text-foreground/85 text-[11px] font-bold whitespace-nowrap">
                <ShoppingBag className="w-3 h-3 text-primary" />
                {useAm ? t("order.card.takeaway") : "Takeaway"}
              </span>
            )}
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider rounded-full border shrink-0 ${style.badge}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
            {statusDisplay}
          </span>
        </div>

        {/* Customer & Time Bar */}
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-secondary/50 border border-border/60 px-3.5 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-primary/12 border border-primary/20 flex items-center justify-center shrink-0">
              <User className="w-4 h-4 text-primary" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-foreground truncate">
                {order.customerName || (useAm ? t("order.card.guest_diner") : "Guest Diner")}
              </h3>
              {order.customerPhone && (
                <a
                  href={`tel:${order.customerPhone}`}
                  className="inline-flex items-center gap-1 text-[11px] font-mono text-primary hover:underline"
                >
                  <Phone className="w-3 h-3" />
                  {order.customerPhone}
                </a>
              )}
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="flex items-center justify-end gap-1 text-xs font-semibold text-foreground/80">
              <Clock className="w-3.5 h-3.5 text-muted-foreground" />
              <span>{time}</span>
            </div>
            <span className="text-[10px] font-medium text-muted-foreground">{day}</span>
          </div>
        </div>
      </div>

      {/* ── Order Items Receipt Body ── */}
      <div className="px-5 py-4 flex-1 flex flex-col gap-3">
        {order.notes && (
          <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-700 dark:text-amber-300">
            <div className="flex items-start gap-2">
              <MessageSquare className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <span className="font-bold text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400 block mb-0.5">
                  {useAm ? t("order.card.order_note") : "Order Note"}
                </span>
                <p className="italic leading-snug">&ldquo;{order.notes}&rdquo;</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            {useAm ? t("order.card.order_items") : "Order Items"}
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
            {totalItemsCount}{" "}
            {useAm
              ? totalItemsCount === 1
                ? t("cart.item")
                : t("cart.items")
              : totalItemsCount === 1
              ? "item"
              : "items"}
          </span>
        </div>

        <div className="divide-y divide-border/50">
          {order.items.map((item, idx) => (
            <div key={idx} className="py-2.5 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="inline-flex items-center justify-center min-w-[28px] h-6 px-1.5 rounded-lg bg-primary/12 text-primary font-mono font-extrabold text-xs shrink-0">
                    {item.quantity}x
                  </span>
                  <span className="text-sm font-semibold text-foreground leading-snug">
                    {useAm ? translateItemNameToAm(item.name, item.nameAm) : item.name}
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-muted-foreground whitespace-nowrap shrink-0 pt-0.5 tabular-nums">
                  {(item.price * item.quantity).toFixed(2)} {currency}
                </span>
              </div>

              {item.notes && (
                <div className="ml-9 mt-1.5 flex items-start gap-1.5 text-[11px] text-amber-700 dark:text-amber-300/90 bg-amber-500/8 px-2.5 py-1.5 rounded-lg border border-amber-500/15">
                  <MessageSquare className="w-3 h-3 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span className="italic">&ldquo;{item.notes}&rdquo;</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── Branded Footer & Controls ── */}
      <div className="px-5 py-4 bg-secondary/35 border-t border-border space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground whitespace-nowrap">
            {useAm ? t("order.card.total_amount") : "Total Amount"}
          </span>
          <span className="font-mono font-black text-primary text-lg sm:text-xl whitespace-nowrap tabular-nums">
            {order.totalAmount.toFixed(2)} {currency}
          </span>
        </div>

        {detailHref && (
          <Link
            href={detailHref}
            className="w-full py-2.5 rounded-xl bg-primary/12 border border-primary/25 text-primary font-bold text-xs tracking-wide hover:bg-primary hover:text-primary-foreground transition-colors flex items-center justify-center"
          >
            {useAm ? t("order.card.track_live") : "Track Live Progress →"}
          </Link>
        )}

        {onUpdateStatus && (
          <div className="space-y-2.5">
            {nextStage && (
              <button
                onClick={() => onUpdateStatus(order.id, nextStage.nextStatus)}
                className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-black text-xs tracking-wider uppercase hover:bg-primary/90 transition-colors flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] cursor-pointer"
              >
                {(() => {
                  const NextIcon = nextStage.icon;
                  return <NextIcon className="w-3.5 h-3.5" />;
                })()}
                <span>{nextStage.label}</span>
              </button>
            )}

            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap">
                Update Status
              </span>
              <div className="relative flex-1">
                <select
                  value={normStatus}
                  onChange={(event) => onUpdateStatus(order.id, event.target.value as OrderStatus)}
                  aria-label="Order Status"
                  className="w-full appearance-none rounded-xl border border-border bg-card pl-3 pr-8 py-2 text-xs font-bold text-foreground outline-none transition-colors hover:border-primary/60 focus:border-primary cursor-pointer"
                >
                  {STATUS_LIST.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
