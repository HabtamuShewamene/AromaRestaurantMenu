"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { Users, QrCode, Ban, Printer, X, Download, Plus, Pencil, Trash2, BellRing, Check, RefreshCw } from "lucide-react";
import { DiningTableRecord } from "@/shared/types/app";
import { QRCodeSVG } from "qrcode.react";

export default function TableManager() {
  const [tables, setTables] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedQrTable, setSelectedQrTable] = useState<any | null>(null);

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<any | null>(null);
  const [tableNumber, setTableNumber] = useState("");
  const [label, setLabel] = useState("");
  const [capacity, setCapacity] = useState("2");
  const [status, setStatus] = useState("AVAILABLE");
  const [qrIdentifier, setQrIdentifier] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [resolvingWaiters, setResolvingWaiters] = useState<Record<string, boolean>>({});

  const qrRef = useRef<HTMLDivElement>(null);

  const loadTables = useCallback(async () => {
    try {
      const res = await fetch("/api/tables");
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setTables(data);
      }
    } catch {
      // background silent failure
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const init = async () => {
      setIsLoading(true);
      await loadTables();
      if (isMounted) setIsLoading(false);
    };
    void init();
    return () => { isMounted = false; };
  }, [loadTables]);

  // Periodic polling for real-time table sessions & waiter requests when visible
  useEffect(() => {
    const runRefresh = async () => {
      if (document.visibilityState !== "visible") return;
      setIsRefreshing(true);
      await loadTables();
      setIsRefreshing(false);
    };
    const timer = setInterval(() => {
      void runRefresh();
    }, 10000);
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void runRefresh();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [loadTables]);

  const openAddModal = () => {
    setEditingTable(null);
    const highestNum = tables.reduce((max, t) => Math.max(max, t.number || 0), 0);
    setTableNumber(String(highestNum + 1));
    setLabel(`Table ${highestNum + 1}`);
    setCapacity("2");
    setStatus("AVAILABLE");
    setQrIdentifier(`table-${highestNum + 1}`);
    setIsFormOpen(true);
  };

  const openEditModal = (t: any) => {
    setEditingTable(t);
    setTableNumber(String(t.number));
    setLabel(t.label || `Table ${t.number}`);
    setCapacity(String(t.capacity || 2));
    setStatus(t.status || "AVAILABLE");
    setQrIdentifier(t.qrIdentifier || `table-${t.number}`);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingTable(null);
  };

  const handleSaveTable = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(tableNumber, 10);
    if (!num || num <= 0) {
      alert("Please enter a valid table number");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        id: editingTable?.id,
        number: num,
        label: label.trim() || `Table ${num}`,
        capacity: parseInt(capacity, 10) || 2,
        status,
        qrIdentifier: qrIdentifier.trim() || `table-${num}`,
      };

      const res = await fetch("/api/tables", {
        method: editingTable ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to save table");
      }

      closeForm();
      await loadTables();
    } catch (err: any) {
      alert(err.message || "Failed to save table");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteTable = async (table: any) => {
    if (!confirm(`Are you sure you want to delete Table #${table.number} (${table.label || `Table ${table.number}`})?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/tables?id=${table.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to delete table");
      }

      await loadTables();
    } catch (err: any) {
      alert(err.message || "Failed to delete table");
    }
  };

  const handleToggleStatus = async (tableId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "OUT_OF_SERVICE" ? "AVAILABLE" : "OUT_OF_SERVICE";
    try {
      const res = await fetch("/api/tables", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: tableId,
          status: nextStatus,
        }),
      });
      if (res.ok) {
        await loadTables();
      }
    } catch {
      alert("Failed to update table status.");
    }
  };

  const handleResolveWaiterRequest = async (requestId: string) => {
    setResolvingWaiters(prev => ({ ...prev, [requestId]: true }));
    try {
      const res = await fetch("/api/waiter", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: requestId,
          status: "RESOLVED",
        }),
      });
      if (res.ok) {
        await loadTables();
      }
    } catch {
      alert("Failed to resolve request.");
    } finally {
      setResolvingWaiters(prev => ({ ...prev, [requestId]: false }));
    }
  };

  // Download QR code as PNG image
  const downloadQrCode = () => {
    if (!qrRef.current || !selectedQrTable) return;
    const svg = qrRef.current.querySelector("svg");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new window.Image();

    // High resolution canvas (600x700 with text header/footer)
    canvas.width = 600;
    canvas.height = 720;

    img.onload = () => {
      if (!ctx) return;
      // White background card
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Top brand header
      ctx.fillStyle = "#111111";
      ctx.font = "bold 32px serif";
      ctx.textAlign = "center";
      ctx.fillText("AROMA RESTAURANT", canvas.width / 2, 60);

      ctx.fillStyle = "#8BD43F";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("SCAN TO VIEW MENU & ORDER", canvas.width / 2, 90);

      // Draw QR in center
      ctx.drawImage(img, 60, 120, 480, 480);

      // Footer table label
      ctx.fillStyle = "#111111";
      ctx.font = "bold 36px sans-serif";
      ctx.fillText(
        selectedQrTable.label || `Table #${selectedQrTable.number}`,
        canvas.width / 2,
        650
      );

      ctx.fillStyle = "#666666";
      ctx.font = "16px sans-serif";
      ctx.fillText(
        `Capacity: ${selectedQrTable.capacity} Guests`,
        canvas.width / 2,
        685
      );

      // Trigger download
      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `aroma-table-${selectedQrTable.number}-qr.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };

    img.src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgData)))}`;
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 md:mb-8 sticky top-0 md:relative z-20 bg-background/95 backdrop-blur-md pt-2 pb-4 border-b border-border md:border-none">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">Tables & QR</h1>
            {isRefreshing && <RefreshCw className="w-4 h-4 text-primary animate-spin" />}
          </div>
          <p className="text-sm text-muted-foreground mt-1 hidden sm:block">
            Manage dining areas, live waiter calls, and generate QR codes for customer ordering.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-primary text-primary-foreground font-bold tracking-wide uppercase hover:bg-[#7bc235] transition-transform active:scale-95 shadow-[0_4px_14px_rgba(139,212,63,0.3)] w-full sm:w-auto"
        >
          <Plus className="w-5 h-5" />
          <span>Add Table</span>
        </button>
      </div>

      {isLoading ? (
        <div className="grid gap-3 sm:gap-5 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-56 rounded-3xl bg-card border border-border animate-pulse" />)}
        </div>
      ) : tables.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center rounded-3xl border border-dashed border-border bg-card/50">
          <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4 text-2xl">🪑</div>
          <h3 className="text-xl font-bold text-foreground">No tables found</h3>
          <p className="text-muted-foreground text-sm mt-2 mb-6">Create your first dining table to generate QR codes for customers.</p>
          <button
            onClick={openAddModal}
            className="px-6 py-2.5 rounded-full bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 transition-colors cursor-pointer"
          >
            Create Table
          </button>
        </div>
      ) : (
        <div className="grid gap-3 sm:gap-5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 pb-10">
          {tables.map((table) => {
            const activeSession = table.tableSessions?.[0];
            const waiterRequests = activeSession?.waiterRequests || [];
            const hasActiveWaiter = waiterRequests.length > 0;
            const isOccupied = table.status === "OCCUPIED" || Boolean(activeSession);
            const isOutOfService = table.status === "OUT_OF_SERVICE";

            let statusColor = "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30";
            let statusText = "Available";

            if (isOutOfService) {
              statusColor = "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30";
              statusText = "Out of Service";
            } else if (isOccupied) {
              statusColor = "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30";
              statusText = "Occupied";
            }

            return (
              <article
                key={table.id}
                className={`bg-card rounded-3xl p-4 sm:p-6 flex flex-col justify-between border transition-all hover:border-primary/40 hover:shadow-md relative ${
                  hasActiveWaiter ? "border-amber-500 ring-2 ring-amber-500/30 shadow-[0_0_20px_rgba(245,158,11,0.2)]" : "border-border"
                }`}
              >
                <div>
                  {/* Top Bar with Number, Label and Status */}
                  <div className="flex items-start justify-between mb-3 gap-2">
                    <div>
                      <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-muted-foreground block mb-0.5">
                        Table #{table.number}
                      </span>
                      <h3 className="text-base sm:text-xl font-bold text-foreground line-clamp-1">
                        {table.label || `Table ${table.number}`}
                      </h3>
                    </div>
                    <span className={`px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest rounded-full border ${statusColor}`}>
                      {statusText}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="flex items-center justify-between text-xs sm:text-sm text-muted-foreground mb-4">
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-primary" /> Capacity: {table.capacity}
                    </span>
                    <span className="text-[11px] text-muted-foreground/80 font-mono">
                      /table/{table.qrIdentifier || table.number}
                    </span>
                  </div>

                  {/* Active Waiter Requests Notification Banner */}
                  {hasActiveWaiter && (
                    <div className="space-y-2 mb-4">
                      {waiterRequests.map((req: any) => {
                        const isResolving = resolvingWaiters[req.id];
                        let reqIcon = "🔔";
                        let reqTitle = "Waiter Call";
                        if (req.type === "REQUEST_BILL") {
                          reqIcon = "🧾";
                          reqTitle = "Bill Requested";
                        } else if (req.type === "REQUEST_WATER") {
                          reqIcon = "💧";
                          reqTitle = "Water Requested";
                        } else if (req.type === "REQUEST_CUTLERY") {
                          reqIcon = "🍴";
                          reqTitle = "Cutlery Requested";
                        }

                        return (
                          <div
                            key={req.id}
                            className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-2 animate-pulse"
                          >
                            <div className="flex items-center gap-2 overflow-hidden">
                              <span className="text-base">{reqIcon}</span>
                              <div className="overflow-hidden">
                                <p className="text-xs font-bold text-amber-600 dark:text-amber-400 leading-tight truncate">
                                  {reqTitle}
                                </p>
                                {req.note && (
                                  <p className="text-[10px] text-amber-600/80 dark:text-amber-300/80 truncate italic">
                                    "{req.note}"
                                  </p>
                                )}
                              </div>
                            </div>
                            <button
                              onClick={() => handleResolveWaiterRequest(req.id)}
                              disabled={isResolving}
                              className="px-2 py-1 rounded-lg bg-amber-500 text-black font-extrabold text-[10px] uppercase tracking-wider hover:bg-amber-400 transition-colors flex items-center gap-1 shrink-0 disabled:opacity-50 cursor-pointer"
                            >
                              <Check className="w-3 h-3" />
                              {isResolving ? "..." : "Resolve"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="space-y-2 pt-3 border-t border-border">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedQrTable(table)}
                      className="flex-1 py-2 rounded-xl bg-primary/10 text-primary border border-primary/20 font-bold text-xs hover:bg-primary hover:text-primary-foreground transition-colors flex justify-center items-center gap-1.5 cursor-pointer"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>QR Code</span>
                    </button>
                    <button
                      onClick={() => openEditModal(table)}
                      className="p-2 rounded-xl border border-border text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
                      title="Edit Table"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteTable(table)}
                      className="p-2 rounded-xl border border-border text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                      title="Delete Table"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => handleToggleStatus(table.id, table.status)}
                    className="w-full py-1.5 rounded-xl bg-secondary text-muted-foreground hover:text-foreground border border-border font-semibold text-xs transition-colors flex justify-center items-center gap-1.5 cursor-pointer"
                  >
                    <Ban className={`w-3 h-3 ${isOutOfService ? "text-primary" : "text-destructive"}`} />
                    <span>{isOutOfService ? "Enable Table" : "Disable Table"}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ── Add / Edit Table Modal ── */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeForm} />
          <div className="relative w-full max-w-md bg-card border border-border rounded-3xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-border mb-5">
              <h2 className="text-xl font-bold text-foreground">
                {editingTable ? "Edit Table" : "Create New Table"}
              </h2>
              <button onClick={closeForm} className="p-1.5 rounded-full bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTable} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Table Number *</label>
                  <input
                    type="number"
                    min="1"
                    value={tableNumber}
                    onChange={(e) => {
                      setTableNumber(e.target.value);
                      if (!editingTable && !label) setLabel(`Table ${e.target.value}`);
                      if (!editingTable) setQrIdentifier(`table-${e.target.value}`);
                    }}
                    required
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Capacity (Guests)</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Table Label / Area</label>
                <input
                  type="text"
                  placeholder="e.g. Window Booth 1, Terrace T2"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                >
                  <option value="AVAILABLE">AVAILABLE</option>
                  <option value="OCCUPIED">OCCUPIED</option>
                  <option value="RESERVED">RESERVED</option>
                  <option value="OUT_OF_SERVICE">OUT OF SERVICE</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">QR Identifier</label>
                <input
                  type="text"
                  placeholder="e.g. table-1"
                  value={qrIdentifier}
                  onChange={(e) => setQrIdentifier(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary font-mono text-xs"
                />
              </div>

              <div className="pt-3 border-t border-border flex gap-3">
                <button
                  type="button"
                  onClick={closeForm}
                  className="flex-1 py-3 rounded-xl border border-border text-muted-foreground hover:text-foreground hover:bg-secondary text-xs font-bold uppercase transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider hover:bg-primary/90 transition-colors disabled:opacity-50 cursor-pointer shadow-md"
                >
                  {isSaving ? "Saving..." : (editingTable ? "Update Table" : "Create Table")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── QR Code Modal with Print & PNG Download ── */}
      {selectedQrTable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedQrTable(null)} />
          <div className="relative w-full max-w-sm bg-card border border-border rounded-3xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setSelectedQrTable(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6 pt-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-primary block mb-1">
                AROMA RESTAURANT
              </span>
              <h2 className="text-2xl font-black text-foreground mb-1">
                {selectedQrTable.label || `Table #${selectedQrTable.number}`}
              </h2>
              <p className="text-xs text-muted-foreground">Scan with any phone camera to browse & order</p>
            </div>

            <div ref={qrRef} className="bg-white p-6 rounded-2xl mb-6 mx-auto w-max shadow-2xl border-4 border-primary/20">
              <QRCodeSVG
                value={`${process.env.NEXT_PUBLIC_APP_URL || (typeof window !== "undefined" ? window.location.origin : "")}/table/${selectedQrTable.qrIdentifier || selectedQrTable.number}`}
                size={220}
                bgColor={"#ffffff"}
                fgColor={"#000000"}
                level={"H"}
                imageSettings={{
                  src: "/aroma-logo.png",
                  x: undefined,
                  y: undefined,
                  height: 44,
                  width: 44,
                  excavate: true,
                }}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={downloadQrCode}
                className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-black text-xs tracking-wider uppercase hover:bg-primary/90 transition-colors flex justify-center items-center gap-2 shadow-lg cursor-pointer"
              >
                <Download className="w-4 h-4" /> Download PNG
              </button>
              <button
                onClick={() => window.print()}
                className="py-3 px-4 rounded-xl border border-border bg-secondary text-foreground font-bold text-xs hover:bg-secondary/70 transition-colors flex justify-center items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
