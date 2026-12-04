"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Monitor, RefreshCw, Smartphone, Store, UtensilsCrossed } from "lucide-react";

export default function AdminStorefrontPreviewPage() {
  const [targetRoute, setTargetRoute] = useState<"/" | "/menu">("/menu");
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary mb-1">
            Live Customer Experience
          </p>
          <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">
            Public Storefront Preview
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Inspect how customers see your menu on mobile and desktop, or open the live public site directly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Page Toggle */}
          <div className="flex items-center p-1 rounded-xl bg-card border border-border">
            <button
              type="button"
              onClick={() => setTargetRoute("/")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                targetRoute === "/"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              Home
            </button>
            <button
              type="button"
              onClick={() => setTargetRoute("/menu")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                targetRoute === "/menu"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <UtensilsCrossed className="w-3.5 h-3.5" />
              Full Menu
            </button>
          </div>

          {/* Device Toggle */}
          <div className="hidden md:flex items-center p-1 rounded-xl bg-card border border-border">
            <button
              type="button"
              onClick={() => setDevice("mobile")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                device === "mobile"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Mobile (375px)
            </button>
            <button
              type="button"
              onClick={() => setDevice("desktop")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                device === "desktop"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              Desktop
            </button>
          </div>

          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="p-2 rounded-xl bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
            title="Refresh Preview"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <Link
            href={targetRoute}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 transition-colors shadow-xs"
          >
            <span>Open Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Preview Frame */}
      <div className="rounded-3xl bg-card border border-border p-3 sm:p-6 flex justify-center overflow-hidden shadow-xs">
        <div
          className={`w-full transition-all duration-300 rounded-2xl overflow-hidden border border-border bg-background shadow-xl ${
            device === "mobile" ? "max-w-[375px] h-[680px]" : "h-[720px]"
          }`}
        >
          <iframe
            key={`${targetRoute}-${reloadKey}`}
            src={targetRoute}
            title="Public Storefront Preview"
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
