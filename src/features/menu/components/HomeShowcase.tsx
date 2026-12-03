"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, MapPin, QrCode, UtensilsCrossed } from "lucide-react";
import { CategoryRecord, MenuItemRecord } from "@/shared/types/app";
import { useLanguage } from "@/components/providers/LanguageProvider";
import MenuCard from "@/features/menu/components/MenuCard";
import MenuItemDetail from "@/features/menu/components/MenuItemDetail";
import BottomNavigation from "@/features/menu/components/BottomNavigation";
import { optimizeImageUrl } from "@/shared/utils/optimizeImageUrl";

type ShowcaseItem = MenuItemRecord & { averageRating?: number; totalReviews?: number };

type HomeShowcaseProps = {
  initialItems?: ShowcaseItem[] | null;
  initialCategories?: CategoryRecord[] | null;
};

export default function HomeShowcase({
  initialItems = null,
  initialCategories = null,
}: HomeShowcaseProps) {
  const { locale, t } = useLanguage();
  const hasInitialData = initialItems !== null && initialCategories !== null;
  const [items, setItems] = useState<ShowcaseItem[]>(initialItems ?? []);
  const [categories, setCategories] = useState<CategoryRecord[]>(initialCategories ?? []);
  const [isLoading, setIsLoading] = useState(!hasInitialData);
  const [selectedItem, setSelectedItem] = useState<MenuItemRecord | null>(null);

  useEffect(() => {
    if (hasInitialData) return;

    const loadShowcase = async () => {
      setIsLoading(true);
      try {
        const [menuRes, catRes] = await Promise.all([
          fetch("/api/menu"),
          fetch("/api/categories"),
        ]);
        const [menuData, catData] = await Promise.all([
          menuRes.json(),
          catRes.json(),
        ]);
        setItems(Array.isArray(menuData) ? menuData : []);
        setCategories(Array.isArray(catData) ? catData : []);
      } catch {
        setItems([]);
        setCategories([]);
      } finally {
        setIsLoading(false);
      }
    };
    void loadShowcase();
  }, [hasInitialData]);

  const chefPicks = useMemo(() => {
    const availableItems = items.filter((item) => item.isAvailable);
    const featuredCandidates = availableItems.filter((item) => item.isFeatured);
    return (featuredCandidates.length > 0 ? featuredCandidates : availableItems).slice(0, 4);
  }, [items]);

  const activeCategories = useMemo(
    () => categories.filter((c) => c.status !== false),
    [categories]
  );

  const categoryCountMap = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const itemCat = typeof item.category === "string" ? item.category : item.category?.name;
      if (itemCat) {
        counts.set(itemCat, (counts.get(itemCat) || 0) + 1);
      }
    }
    return counts;
  }, [items]);

  const getCategoryDishCount = (cat: CategoryRecord) =>
    cat.itemCount ?? cat._count?.menuItems ?? categoryCountMap.get(cat.name) ?? 0;

  return (
    <div className={`bg-background ${locale === "am" ? "font-amharic" : ""}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16 space-y-10 sm:space-y-16 pb-28 md:pb-20">
        {/* ── Section 1: Chef's Signature Picks ── */}
        <section id="featured-dishes" className="space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
            <div>
              <p className={`text-[10px] sm:text-[11px] font-bold uppercase text-primary mb-1 ${locale === "am" ? "font-amharic" : "tracking-[0.22em]"}`}>
                {t("home.featured_eyebrow")}
              </p>
              <h2 className={`text-xl sm:text-3xl font-bold text-foreground tracking-tight ${locale === "am" ? "font-amharic" : "font-playfair"}`}>
                {t("home.featured_title")}
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                {t("home.featured_subtitle")}
              </p>
            </div>

            <Link
              href="/menu"
              className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-xs sm:text-sm font-bold hover:bg-primary/90 transition-all shadow-sm self-start sm:self-auto shrink-0"
            >
              <span>{t("home.explore_full_menu")}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="rounded-2xl sm:rounded-[1.75rem] bg-card border border-border overflow-hidden animate-pulse flex flex-row sm:flex-col"
                >
                  <div className="w-[112px] min-h-[124px] sm:min-h-0 sm:w-full sm:h-44 bg-secondary shrink-0" />
                  <div className="p-3 sm:p-4 flex-1 space-y-2.5">
                    <div className="h-3 w-16 rounded-full bg-secondary" />
                    <div className="h-4 w-3/4 rounded-full bg-secondary" />
                    <div className="h-3 w-full rounded-full bg-secondary" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {chefPicks.map((item, i) => (
                <MenuCard
                  key={item.id}
                  item={item}
                  onViewDetails={setSelectedItem}
                  index={i}
                />
              ))}
            </div>
          )}
        </section>

        {/* ── Section 2: Browse by Category ── */}
        {activeCategories.length > 0 && (
          <section className="space-y-4 sm:space-y-6">
            <div>
              <p className={`text-[10px] sm:text-[11px] font-bold uppercase text-primary mb-1 ${locale === "am" ? "font-amharic" : "tracking-[0.22em]"}`}>
                {t("home.categories_eyebrow")}
              </p>
              <h2 className={`text-xl sm:text-3xl font-bold text-foreground tracking-tight ${locale === "am" ? "font-amharic" : "font-playfair"}`}>
                {t("home.categories_title")}
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                {t("home.categories_subtitle")}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5">
              {activeCategories.map((cat) => {
                const count = getCategoryDishCount(cat);
                const label = locale === "am" && cat.nameAm ? cat.nameAm : cat.name;

                return (
                  <Link
                    key={cat.id}
                    href={`/menu?category=${encodeURIComponent(cat.name)}`}
                    className="group bg-card rounded-2xl border border-border overflow-hidden hover:border-primary/40 hover:shadow-md transition-all flex flex-col"
                  >
                    <div className="relative h-24 sm:h-36 w-full bg-secondary overflow-hidden">
                      {cat.image ? (
                        <Image
                          src={optimizeImageUrl(cat.image, 600)}
                          alt={label}
                          fill
                          unoptimized
                          sizes="(max-width: 768px) 50vw, 25vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                          <UtensilsCrossed className="w-8 h-8 opacity-40" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                      <span className="absolute bottom-2 right-2 sm:bottom-2.5 sm:right-2.5 px-2 sm:px-2.5 py-0.5 rounded-full bg-card/90 backdrop-blur-md border border-border text-[10px] font-bold text-foreground">
                        {count} {t("home.dishes_count")}
                      </span>
                    </div>

                    <div className="p-2.5 sm:p-4 flex items-center justify-between gap-1.5 sm:gap-2">
                      <span className="font-bold text-[13px] sm:text-base text-foreground group-hover:text-primary transition-colors line-clamp-1">
                        {label}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Section 3: About Aroma & Visit Details ── */}
        <section className="rounded-2xl sm:rounded-3xl bg-card border border-border p-5 sm:p-10 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
            <div className="lg:col-span-7 space-y-3 sm:space-y-4">
              <p className={`text-[10px] sm:text-[11px] font-bold uppercase text-primary ${locale === "am" ? "font-amharic" : "tracking-[0.22em]"}`}>
                {t("home.story_eyebrow")}
              </p>
              <h2 className={`text-xl sm:text-3xl font-bold text-foreground leading-tight ${locale === "am" ? "font-amharic" : "font-playfair"}`}>
                {t("home.story_title")}
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-2xl">
                {t("home.story_description")}
              </p>
              <div className="pt-2">
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground text-xs sm:text-sm font-bold hover:bg-primary/90 transition-all shadow-sm"
                >
                  <span>{t("home.explore_full_menu")}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid gap-3">
              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-secondary/50 border border-border/70">
                <div className="w-9 h-9 rounded-xl bg-primary/12 border border-primary/20 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {t("home.hours_label")}
                  </p>
                  <p className="text-sm font-semibold text-foreground mt-0.5">
                    {t("home.hours_value")}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-secondary/50 border border-border/70">
                <div className="w-9 h-9 rounded-xl bg-primary/12 border border-primary/20 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {t("home.location_label")}
                  </p>
                  <p className="text-sm font-semibold text-foreground mt-0.5">
                    {t("home.location_value")}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-secondary/50 border border-border/70">
                <div className="w-9 h-9 rounded-xl bg-primary/12 border border-primary/20 flex items-center justify-center shrink-0">
                  <QrCode className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {t("home.order_online_label")}
                  </p>
                  <p className="text-sm font-semibold text-foreground mt-0.5">
                    {t("home.order_online_value")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {selectedItem && (
        <MenuItemDetail
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}

      <BottomNavigation />
    </div>
  );
}
