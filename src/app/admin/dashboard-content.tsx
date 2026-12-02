"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { OrderRecord, MenuItemRecord } from "@/shared/types/app";
import { ShoppingBag, ArrowRight, RefreshCw, ChefHat, BellRing, Check, Utensils, QrCode, Plus } from "lucide-react";

export default function AdminDashboardContent() {
  const [dateStr, setDateStr] = useState("");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItemRecord[]>([]);
  const [waiterRequests, setWaiterRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  const fetchDashboardData = useCallback(async (includeMenu = false) => {
    try {
      const requests: Promise<Response>[] = [
        fetch("/api/orders"),
        fetch("/api/waiter"),
      ];
      if (includeMenu) {
        requests.push(fetch("/api/menu"));
      }

      const responses = await Promise.all(requests);
      const [ordersRes, waiterRes, menuRes] = responses;

      const [ordersData, waiterData, menuData] = await Promise.all([
        ordersRes.json().catch(() => []),
        waiterRes.json().catch(() => []),
        menuRes ? menuRes.json().catch(() => null) : Promise.resolve(null),
      ]);

      setOrders(Array.isArray(ordersData) ? ordersData : []);
      setWaiterRequests(Array.isArray(waiterData) ? waiterData : []);
      if (Array.isArray(menuData)) {
        setMenuItems(menuData);
      }
    } catch (err) {
      console.error("Dashboard data fetch error:", err);
    }
  }, []);

  useEffect(() => {
    const today = new Date();
    setDateStr(today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }));

    let isMounted = true;
    const init = async () => {
      setIsLoading(true);
      await fetchDashboardData(true);
      if (isMounted) setIsLoading(false);
    };
    void init();
    return () => { isMounted = false; };
  }, [fetchDashboardData]);

  // Periodic polling every 12s only when tab is visible
  useEffect(() => {
    const runRefresh = async () => {
      if (document.visibilityState !== "visible") return;
      setIsRefreshing(true);
      await fetchDashboardData(false);
      setIsRefreshing(false);
    };
    const interval = setInterval(() => {
      void runRefresh();
    }, 12000);
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void runRefresh();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [fetchDashboardData]);

  const handleResolveWaiter = async (id: string) => {
    setResolvingId(id);
    try {
      const res = await fetch("/api/waiter", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "RESOLVED" }),
      });
      if (res.ok) {
        setWaiterRequests((prev) => prev.filter((r) => r.id !== id));
      }
    } catch {
      alert("Failed to resolve request");
    } finally {
      setResolvingId(null);
    }
  };

  // 1. All active operational orders regardless of date
  const activeOrders = orders.filter((o) =>
    ["NEW", "PENDING", "CONFIRMED", "PREPARING", "READY"].includes(o.status?.toUpperCase())
  );

  // 2. Orders completed today
  const today = new Date();
  const completedToday = orders.filter((o) => {
    const norm = o.status?.toUpperCase();
    if (norm !== "SERVED" && norm !== "COMPLETED") return false;
    const d = new Date(o.createdAt);
    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  });

  // Display orders: Active orders first, followed by completed today
  const displayOrders = [...activeOrders, ...completedToday];

  const newOrdersCount = orders.filter((o) =>
    ["NEW", "PENDING", "CONFIRMED"].includes(o.status?.toUpperCase())
  ).length;
  const preparingOrdersCount = orders.filter((o) => o.status?.toUpperCase() === "PREPARING").length;
  const readyOrdersCount = orders.filter((o) => o.status?.toUpperCase() === "READY").length;
  const unavailableItemsCount = menuItems.filter((m) => !m.isAvailable).length;

  const todayRevenue = [...activeOrders, ...completedToday].reduce(
    (sum, o) => sum + (o.totalAmount || 0),
    0
  );
  const avgOrderValue = displayOrders.length > 0 ? todayRevenue / displayOrders.length : 0;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground mb-1">
              Dashboard
            </h1>
            {isRefreshing && <RefreshCw className="w-5 h-5 text-primary animate-spin" />}
          </div>
          <p className="text-sm text-muted-foreground">
            {dateStr ? `${dateStr} · Live Restaurant Operations` : "Loading..."}
          </p>
        </div>

        {/* Quick Shortcut Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/kitchen"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-bold hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer"
          >
            <ChefHat className="w-4 h-4" />
            <span>Kitchen KDS</span>
          </Link>
          <Link
            href="/admin/tables"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary border border-border text-foreground text-xs font-bold hover:bg-secondary/70 transition-colors cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
            <span>Tables & QR</span>
          </Link>
          <Link
            href="/admin/menu"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary border border-border text-foreground text-xs font-bold hover:bg-secondary/70 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Manage Menu</span>
          </Link>
          <button
            onClick={() => {
              setIsRefreshing(true);
              fetchDashboardData(true).finally(() => setIsRefreshing(false));
            }}
            className="p-2.5 rounded-xl bg-secondary border border-border text-muted-foreground hover:text-foreground hover:bg-secondary/70 transition-colors cursor-pointer"
            title="Refresh Dashboard"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* ── Active Waiter Calls Alert Banner ── */}
      {waiterRequests.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 space-y-3 shadow-[0_0_20px_rgba(245,158,11,0.15)] animate-fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-3 w-3 rounded-full bg-amber-500 animate-ping" />
              <h3 className="font-extrabold text-sm text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-2">
                <BellRing className="w-4 h-4" />
                Active Table Assistance Calls ({waiterRequests.length})
              </h3>
            </div>
            <Link
              href="/admin/tables"
              className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
            >
              View on Tables <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
            {waiterRequests.map((req) => {
              const isResolving = resolvingId === req.id;
              const tableNum = req.table?.number || "Unknown";
              let reqName = "Call Waiter";
              if (req.type === "REQUEST_BILL") reqName = "Bill Requested";
              else if (req.type === "REQUEST_WATER") reqName = "Water Requested";
              else if (req.type === "REQUEST_CUTLERY") reqName = "Cutlery Requested";

              return (
                <div
                  key={req.id}
                  className="bg-card/90 border border-amber-500/30 rounded-xl p-3 flex items-center justify-between gap-2 shadow-xs"
                >
                  <div className="truncate">
                    <p className="font-black text-xs text-foreground">
                      Table #{tableNum} · {reqName}
                    </p>
                    {req.note && (
                      <p className="text-[11px] text-amber-600/80 dark:text-amber-200/70 italic truncate">
                        "{req.note}"
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => handleResolveWaiter(req.id)}
                    disabled={isResolving}
                    className="px-2.5 py-1 rounded-lg bg-amber-500 text-black font-extrabold text-xs uppercase hover:bg-amber-400 transition-colors shrink-0 disabled:opacity-50 flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                    {isResolving ? "..." : "Done"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Operational Metrics ── */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        <StatCard title="NEW ORDERS" value={newOrdersCount} color="text-amber-500" highlight={newOrdersCount > 0} />
        <StatCard title="IN PREPARATION" value={preparingOrdersCount} color="text-blue-500" />
        <StatCard title="READY TO SERVE" value={readyOrdersCount} color="text-green-500" highlight={readyOrdersCount > 0} />
        <StatCard title="ACTIVE REVENUE" value={`${Math.round(todayRevenue).toLocaleString()} ETB`} color="text-primary" />
        <StatCard title="AVG ORDER VALUE" value={`${Math.round(avgOrderValue).toLocaleString()} ETB`} color="text-foreground" />
      </div>

      {/* Secondary Metrics */}
      <div className="grid gap-4 grid-cols-2 sm:grid-cols-3">
        <div className="bg-card p-4 rounded-2xl border border-border flex items-center justify-between">
          <span className="text-xs font-semibold text-muted-foreground">Total Menu Items</span>
          <span className="text-xl font-black text-foreground">{menuItems.length}</span>
        </div>
        <div className="bg-card p-4 rounded-2xl border border-border flex items-center justify-between">
          <span className="text-xs font-semibold text-muted-foreground">Unavailable Dishes</span>
          <span className={`text-xl font-black ${unavailableItemsCount > 0 ? "text-red-500" : "text-muted-foreground"}`}>
            {unavailableItemsCount}
          </span>
        </div>
        <div className="bg-card p-4 rounded-2xl border border-border flex items-center justify-between col-span-2 sm:col-span-1">
          <span className="text-xs font-semibold text-muted-foreground">Active Dining Sessions</span>
          <span className="text-xl font-black text-primary">{activeOrders.length}</span>
        </div>
      </div>

      {/* ── Live Order Feed ── */}
      <div className="bg-card rounded-3xl p-6 border border-border flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-foreground">Live Order Feed</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Active kitchen and guest dining orders ({displayOrders.length})
            </p>
          </div>
          <Link href="/admin/orders" className="text-sm font-bold text-primary hover:underline flex items-center gap-1">
            View all orders <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-secondary rounded-xl"></div>
            ))}
          </div>
        ) : displayOrders.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4 text-muted-foreground">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-foreground">No active orders right now</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Incoming customer orders will appear here automatically in real time.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayOrders.slice(0, 10).map((order) => {
              const time = new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
              const tableText = order.tableNumber ? `Table #${order.tableNumber}` : order.orderType === "TAKEAWAY" ? "Takeaway" : "Guest Diner";
              const itemCount = order.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;

              let statusColor = "text-muted-foreground bg-secondary";
              if (["NEW", "PENDING", "CONFIRMED"].includes(order.status)) {
                statusColor = "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/30";
              } else if (order.status === "PREPARING") {
                statusColor = "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/30";
              } else if (order.status === "READY") {
                statusColor = "text-primary bg-primary/10 border-primary/30";
              } else if (order.status === "SERVED" || order.status === "COMPLETED") {
                statusColor = "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
              }

              return (
                <Link key={order.id} href="/admin/orders" className="block group">
                  <div className="flex items-center justify-between p-4 rounded-xl border border-border/40 hover:border-border hover:bg-secondary/60 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-bold text-xs text-muted-foreground font-mono">
                        #{order.id.slice(0, 4).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-foreground group-hover:text-primary transition-colors">
                          {tableText} {order.customerName ? `· ${order.customerName}` : ""}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {itemCount} item{itemCount !== 1 ? "s" : ""} · {order.totalAmount.toFixed(2)} ETB · {time}
                        </p>
                      </div>
                    </div>
                    <div className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full border ${statusColor}`}>
                      {order.status}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  color,
  highlight = false,
}: {
  title: string;
  value: string | number;
  color: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`bg-card p-5 rounded-2xl border flex flex-col justify-between h-32 transition-all ${
        highlight ? "border-primary/40 shadow-[0_0_15px_rgba(139,212,63,0.1)]" : "border-border"
      }`}
    >
      <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{title}</h3>
      <div className={`text-2xl sm:text-3xl font-black ${color} tracking-tight`}>{value}</div>
    </div>
  );
}
