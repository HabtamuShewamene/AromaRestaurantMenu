"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import OrderCard from "@/features/admin/components/OrderCard";
import SearchBar from "@/features/menu/components/SearchBar";
import { OrderRecord, OrderStatus } from "@/shared/types/app";
import { RefreshCw, Volume2, VolumeX, ShoppingBag } from "lucide-react";

const ORDER_FILTERS = [
  "All",
  "NEW",
  "PREPARING",
  "READY",
  "SERVED",
  "COMPLETED",
  "CANCELLED",
];

function playOrderChime() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(659.25, now); // E5
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.2); // A5
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.45);
  } catch {
    // audio blocked
  }
}

export default function AdminOrdersManager() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const seenOrderIds = useRef<Set<string>>(new Set());
  const isInitialLoad = useRef(true);

  const fetchOrders = useCallback(async () => {
    try {
      const response = await fetch("/api/orders");
      const data = await response.json();
      if (response.ok && Array.isArray(data)) {
        if (!isInitialLoad.current) {
          const incomingNew = data.filter(
            (o) => ["NEW", "PENDING", "CONFIRMED"].includes(o.status?.toUpperCase()) && !seenOrderIds.current.has(o.id)
          );
          if (incomingNew.length > 0 && soundEnabled) {
            playOrderChime();
          }
        }

        data.forEach((o) => seenOrderIds.current.add(o.id));
        setOrders(data);
        isInitialLoad.current = false;
      }
    } catch {
      // background silent
    }
  }, [soundEnabled]);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      setIsLoading(true);
      await fetchOrders();
      if (isMounted) setIsLoading(false);
    };
    void load();
    return () => { isMounted = false; };
  }, [fetchOrders]);

  useEffect(() => {
    const runRefresh = async () => {
      if (document.visibilityState !== "visible") return;
      setIsRefreshing(true);
      await fetchOrders();
      setIsRefreshing(false);
    };
    const interval = setInterval(() => {
      void runRefresh();
    }, 10000);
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
  }, [fetchOrders]);

  const updateStatus = async (id: string, status: OrderStatus) => {
    const prevOrders = orders;
    setOrders((currentOrders) =>
      currentOrders.map((order) => (order.id === id ? { ...order, status } : order))
    );

    try {
      const response = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();

      if (!response.ok) {
        setOrders(prevOrders);
        setMessage(data.message ?? "Unable to update order status.");
        return;
      }

      setOrders((currentOrders) =>
        currentOrders.map((order) => (order.id === id ? data : order))
      );
      setMessage(`Order #${id.slice(0, 6).toUpperCase()} updated to ${status}.`);
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setOrders(prevOrders);
      setMessage(err instanceof Error ? err.message : "Failed to update order");
    }
  };

  const getStatusCount = (filter: string) => {
    if (filter === "All") return orders.length;
    return orders.filter((o) => {
      const norm = o.status?.toUpperCase();
      if (filter === "NEW") return norm === "NEW" || norm === "PENDING" || norm === "CONFIRMED";
      return norm === filter;
    }).length;
  };

  const filteredOrders = orders.filter((order) => {
    // 1. Status Filter
    const norm = order.status?.toUpperCase();
    let matchesStatus = true;
    if (activeFilter !== "All") {
      if (activeFilter === "NEW") {
        matchesStatus = norm === "NEW" || norm === "PENDING" || norm === "CONFIRMED";
      } else {
        matchesStatus = norm === activeFilter;
      }
    }

    if (!matchesStatus) return false;

    // 2. Search Filter
    const query = search.trim().toLowerCase();
    if (!query) return true;

    const matchesId = order.id.toLowerCase().includes(query);
    const matchesCustomer = order.customerName ? order.customerName.toLowerCase().includes(query) : false;
    const matchesPhone = order.customerPhone ? order.customerPhone.toLowerCase().includes(query) : false;
    const matchesTable = order.tableNumber ? String(order.tableNumber).includes(query) : false;
    const matchesItems = order.items.some((item) => item.name.toLowerCase().includes(query));

    return matchesId || matchesCustomer || matchesPhone || matchesTable || matchesItems;
  });

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 md:mb-8 sticky top-0 md:relative z-20 bg-background/95 backdrop-blur-md pt-2 pb-4 border-b border-border md:border-none">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">Orders</h1>
            {isRefreshing && <RefreshCw className="w-4 h-4 text-primary animate-spin" />}
          </div>
          <p className="text-sm text-muted-foreground mt-1 hidden sm:block">
            Monitor, filter, and process live guest dining and takeaway requests.
          </p>
        </div>

        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border text-xs font-bold transition-all w-full sm:w-auto cursor-pointer ${
            soundEnabled
              ? "bg-primary/10 border-primary/30 text-primary hover:bg-primary/20"
              : "bg-card border-border text-muted-foreground hover:bg-secondary hover:text-foreground"
          }`}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 text-primary" /> : <VolumeX className="w-4 h-4" />}
          <span>{soundEnabled ? "Sound Alerts: On" : "Sound Alerts: Off"}</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4 mb-6">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by order #, customer name, phone, table number, or dish..."
          showSuggestions={false}
        />

        {/* Filter Pills with Counts */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {ORDER_FILTERS.map((filter) => {
            const count = getStatusCount(filter);
            const isActive = activeFilter === filter;

            return (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                  isActive
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-card text-muted-foreground border-border hover:text-foreground hover:border-primary/30"
                }`}
              >
                <span>{filter}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                    isActive ? "bg-black/20 text-white" : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {message && (
        <div className="mb-6 p-4 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm font-bold animate-fade-in">
          {message}
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-5 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-72 rounded-3xl bg-card border border-border animate-pulse" />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center rounded-3xl border border-dashed border-border bg-card/50">
          <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4 text-2xl">
            📝
          </div>
          <h3 className="text-xl font-bold text-foreground">No orders found</h3>
          <p className="text-muted-foreground text-sm max-w-md mt-2">
            {search ? "No orders match your search query." : "No orders match the current filter criteria."}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 items-stretch">
          {filteredOrders.map((order) => (
            <OrderCard key={order.id} order={order} onUpdateStatus={updateStatus} />
          ))}
        </div>
      )}
    </div>
  );
}
