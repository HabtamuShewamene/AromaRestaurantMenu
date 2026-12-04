"use client";

import {
  LayoutDashboard,
  Utensils,
  ListTree,
  PlusCircle,
  ShoppingBag,
  ChefHat,
  QrCode,
  Settings,
  LogOut,
  Menu as MenuIcon,
  X,
  Home,
  Store,
  Eye,
  ExternalLink
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useState } from "react";
import { signOut } from "next-auth/react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  type NavItem = {
    label: string;
    href: string;
    icon: typeof LayoutDashboard;
    external?: boolean;
  };

  const navGroups: Array<{ label: string; items: NavItem[] }> = [
    {
      label: "MAIN",
      items: [
        { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
      ],
    },
    {
      label: "MENU",
      items: [
        { label: "Menu Items", href: "/admin/menu", icon: Utensils },
        { label: "Categories", href: "/admin/categories", icon: ListTree },
      ],
    },
    {
      label: "ORDERS",
      items: [
        { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
        { label: "Kitchen", href: "/kitchen", icon: ChefHat },
      ],
    },
    {
      label: "RESTAURANT",
      items: [
        { label: "Tables & QR", href: "/admin/tables", icon: QrCode },
      ],
    },
    {
      label: "PUBLIC VIEW",
      items: [
        { label: "Storefront Preview", href: "/admin/preview", icon: Eye },
        { label: "Open Customer Site", href: "/", icon: Store, external: true },
      ],
    },
    {
      label: "SYSTEM",
      items: [
        { label: "Settings", href: "/admin/settings", icon: Settings },
      ],
    },
  ];

  const bottomNavItems = [
    { label: "Dashboard", href: "/admin/dashboard", icon: Home },
    { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
    { label: "Kitchen", href: "/kitchen", icon: ChefHat },
    { label: "Menu", href: "/admin/menu", icon: Utensils },
  ];

  return (
    <div className="flex min-h-screen bg-background">
      {/* --- DESKTOP SIDEBAR --- */}
      <aside className="hidden md:flex fixed z-40 h-full w-64 border-r border-border bg-card flex-col justify-between overflow-y-auto no-scrollbar shadow-sm">
        <div className="p-6">
          <Link href="/admin/dashboard" className="mb-8 flex items-center gap-2.5">
            <div className="flex items-center justify-center w-10 h-10 relative">
              <img src="/aroma-logo.png?v=3" alt="Aroma Logo" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-foreground font-playfair">AROMA</span>
              <span className="text-[9px] tracking-[0.2em] text-primary font-semibold uppercase -mt-1">
                Admin Portal
              </span>
            </div>
          </Link>

          <nav className="space-y-6">
            {navGroups.map((group) => (
              <div key={group.label} className="space-y-1.5">
                <p className="px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  {group.label}
                </p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isExternal = Boolean(item.external);
                  const isActive =
                    !isExternal &&
                    (pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href)));

                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                        isActive
                          ? "bg-primary/10 text-primary border border-primary/20"
                          : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className={`h-4 w-4 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                        <span>{item.label}</span>
                      </span>
                      {isExternal && <ExternalLink className="h-3.5 w-3.5 opacity-60" />}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        <div className="p-6 border-t border-border space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs text-muted-foreground font-medium">Appearance</span>
            <ThemeToggle />
          </div>
          <button 
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/10 transition-all cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* --- MOBILE HEADER --- */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-50 h-16 bg-card/95 backdrop-blur-xl border-b border-border flex items-center justify-between px-3 sm:px-4">
        <Link href="/admin/dashboard" className="flex items-center gap-2 min-w-0">
          <img src="/aroma-logo.png?v=3" alt="Aroma Logo" className="w-8 h-8 object-contain shrink-0" />
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-bold tracking-tight text-foreground font-playfair leading-none">AROMA</span>
            <span className="text-[8px] tracking-[0.2em] text-primary font-semibold uppercase">Admin</span>
          </div>
        </Link>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/admin/preview"
            className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border text-xs font-bold transition-colors ${
              pathname === "/admin/preview"
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-primary/10 border-primary/25 text-primary hover:bg-primary/20"
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Public View</span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      {/* --- MAIN CONTENT --- */}
      {/* pt-20 for mobile header, pb-24 for mobile bottom nav, md:ml-64 for desktop sidebar */}
      <main className="flex-1 md:ml-64 pt-20 pb-24 md:pt-8 md:pb-8 px-3.5 sm:px-6 md:p-8 min-h-screen overflow-x-hidden w-full">
        {children}
      </main>

      {/* --- MOBILE BOTTOM NAV --- */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-t border-border" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
        <div className="flex items-center justify-around h-16 px-1.5">
          {bottomNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = !isMoreMenuOpen && (pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href)));
            
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setIsMoreMenuOpen(false)}
                className={`flex flex-col items-center justify-center flex-1 h-12 rounded-xl gap-1 transition-colors ${
                  isActive ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className={`h-[18px] w-[18px] ${isActive ? "text-primary" : ""}`} />
                <span className="text-[10px] font-semibold leading-none">{item.label}</span>
              </Link>
            );
          })}
          
          <button 
            onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
            className={`flex flex-col items-center justify-center flex-1 h-12 rounded-xl gap-1 transition-colors cursor-pointer ${
              isMoreMenuOpen ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {isMoreMenuOpen ? <X className="h-[18px] w-[18px]" /> : <MenuIcon className="h-[18px] w-[18px]" />}
            <span className="text-[10px] font-semibold leading-none">{isMoreMenuOpen ? "Close" : "More"}</span>
          </button>
        </div>
      </div>

      {/* --- MOBILE MORE MENU --- */}
      {isMoreMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-background flex flex-col pt-16 pb-20 overflow-y-auto animate-in fade-in duration-200">
          {/* Nav Items Grid */}
          <div className="flex-1 px-4 py-4 space-y-5">
            {navGroups.map((group) => (
              <div key={group.label}>
                <p className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase px-1 mb-2">
                  {group.label}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isExternal = Boolean(item.external);
                    const isActive =
                      !isExternal &&
                      (pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href)));

                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noopener noreferrer" : undefined}
                        onClick={() => setIsMoreMenuOpen(false)}
                        className={`flex items-center gap-3 w-full px-3.5 py-3 rounded-2xl transition-all ${
                          group.items.length === 1 ? "col-span-2" : ""
                        } ${
                          isActive
                            ? "bg-primary/12 border border-primary/30 text-primary"
                            : "bg-card border border-border text-foreground hover:bg-foreground/5"
                        }`}
                      >
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${isActive ? "bg-primary/20" : "bg-secondary"}`}>
                          <Icon className={`h-4 w-4 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                        </div>
                        <span className="text-xs font-bold leading-tight line-clamp-2">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Logout */}
          <div className="px-4 pb-3 pt-2 border-t border-border">
            <button 
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 font-bold text-sm cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
