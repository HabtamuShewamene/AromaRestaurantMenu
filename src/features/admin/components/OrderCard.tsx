import { OrderRecord, OrderStatus } from "@/shared/types/app";
import { Utensils, MessageSquare, Clock, Phone, CheckCircle, ChefHat, CheckCheck } from "lucide-react";

type OrderCardProps = {
  order: OrderRecord;
  onUpdateStatus?: (id: string, status: OrderStatus) => void;
};

const STATUS_LIST: OrderStatus[] = [
  "NEW",
  "PREPARING",
  "READY",
  "SERVED",
  "COMPLETED",
  "CANCELLED",
];

export default function OrderCard({ order, onUpdateStatus }: OrderCardProps) {
  const normStatus = order.status.toUpperCase() as OrderStatus;

  let statusColor = "bg-secondary text-muted-foreground border-border";
  if (["NEW", "PENDING", "CONFIRMED"].includes(normStatus)) {
    statusColor = "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30";
  } else if (normStatus === "PREPARING") {
    statusColor = "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30";
  } else if (normStatus === "READY") {
    statusColor = "bg-primary/10 text-primary border-primary/30";
  } else if (normStatus === "SERVED") {
    statusColor = "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30";
  } else if (normStatus === "COMPLETED") {
    statusColor = "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";
  } else if (normStatus === "CANCELLED") {
    statusColor = "bg-destructive/10 text-destructive border-destructive/30";
  }

  const timeStr = new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  // Quick Action transition
  let nextStatus: OrderStatus | null = null;
  let nextActionLabel = "";
  let nextActionIcon = CheckCircle;

  if (["NEW", "PENDING", "CONFIRMED"].includes(normStatus)) {
    nextStatus = "PREPARING";
    nextActionLabel = "Start Preparing";
    nextActionIcon = ChefHat;
  } else if (normStatus === "PREPARING") {
    nextStatus = "READY";
    nextActionLabel = "Mark Ready";
    nextActionIcon = CheckCircle;
  } else if (normStatus === "READY") {
    nextStatus = "SERVED";
    nextActionLabel = "Mark Served";
    nextActionIcon = CheckCheck;
  } else if (normStatus === "SERVED") {
    nextStatus = "COMPLETED";
    nextActionLabel = "Complete Order";
    nextActionIcon = CheckCheck;
  }

  return (
    <article className="bg-card rounded-3xl p-4 sm:p-6 flex flex-col justify-between border border-border transition-all hover:border-primary/40 hover:shadow-md">
      <div>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4 mb-3">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-1.5">
              <span className="text-xs sm:text-sm font-black text-foreground font-mono tracking-wider">
                #{order.id.slice(0, 6).toUpperCase()}
              </span>
              {order.tableNumber ? (
                <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2 py-0.5 rounded-md bg-secondary border border-border text-muted-foreground text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">
                  <Utensils className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-primary" /> T{order.tableNumber}
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-md bg-primary/10 border border-primary/20 text-primary text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">
                  Takeaway
                </span>
              )}
            </div>

            {order.customerName && (
              <h3 className="text-xs sm:text-sm font-bold text-foreground line-clamp-1">{order.customerName}</h3>
            )}

            {order.customerPhone && (
              <a
                href={`tel:${order.customerPhone}`}
                className="inline-flex items-center gap-1.5 text-[11px] text-primary hover:underline mt-0.5 font-mono"
              >
                <Phone className="w-3 h-3 text-primary" /> {order.customerPhone}
              </a>
            )}

            <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-muted-foreground mt-1">
              <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> {timeStr}
            </div>
          </div>

          <span className={`self-start sm:self-auto px-2 sm:px-2.5 py-0.5 sm:py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest rounded-full border ${statusColor}`}>
            {order.status}
          </span>
        </div>

        {/* Overall Order Notes (Instructions) */}
        {order.notes && (
          <div className="mb-3 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300">
            <div className="flex items-start gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <span className="font-bold text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400 block mb-0.5">Order Note</span>
                <span className="italic leading-snug">"{order.notes}"</span>
              </div>
            </div>
          </div>
        )}

        {/* Order Items */}
        <div className="space-y-2 py-3 border-t border-b border-border mb-3">
          {order.items.map((item, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between items-start gap-2">
                <span className="text-xs sm:text-sm text-foreground leading-tight">
                  <strong className="text-primary mr-1.5 bg-primary/10 px-1.5 py-0.5 rounded text-xs">
                    {item.quantity}x
                  </strong>
                  {item.name}
                </span>
                <span className="font-mono text-xs font-bold text-muted-foreground whitespace-nowrap mt-0.5">
                  {(item.price * item.quantity).toFixed(2)} ETB
                </span>
              </div>

              {item.notes && (
                <div className="ml-6 mt-1 flex items-start gap-1 text-[11px] text-amber-700 dark:text-amber-300/90 bg-amber-500/5 px-2 py-1 rounded border border-amber-500/10">
                  <MessageSquare className="w-3 h-3 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span className="italic">"{item.notes}"</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Footer / Actions */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Total Amount</span>
          <span className="font-mono font-black text-primary text-base sm:text-xl">
            {order.totalAmount.toFixed(2)} ETB
          </span>
        </div>

        {onUpdateStatus && (
          <div className="space-y-2">
            {nextStatus && (
              <button
                onClick={() => onUpdateStatus(order.id, nextStatus!)}
                className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-black text-xs tracking-wider uppercase hover:bg-primary/90 transition-colors flex items-center justify-center gap-1.5 shadow-sm active:scale-98 cursor-pointer"
              >
                {(() => {
                  const NextIcon = nextActionIcon;
                  return <NextIcon className="w-3.5 h-3.5" />;
                })()}
                <span>{nextActionLabel}</span>
              </button>
            )}

            <div className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider shrink-0">Status:</span>
              <select
                value={normStatus}
                onChange={(event) => onUpdateStatus(order.id, event.target.value as OrderStatus)}
                className="flex-1 rounded-xl border border-border bg-background px-2.5 py-1.5 text-xs font-bold text-foreground outline-none transition-all hover:border-primary focus:border-primary cursor-pointer"
              >
                {STATUS_LIST.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
