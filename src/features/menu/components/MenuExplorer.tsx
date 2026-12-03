"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import FilterBar from "@/features/menu/components/FilterBar";
import MenuCard from "@/features/menu/components/MenuCard";
import MenuItemDetail from "@/features/menu/components/MenuItemDetail";
import SearchBar from "@/features/menu/components/SearchBar";
import HeroSection from "@/features/menu/components/HeroSection";
import BottomNavigation from "@/features/menu/components/BottomNavigation";
import { CategoryRecord, MenuItemRecord } from "@/shared/types/app";
import { useLanguage } from "@/components/providers/LanguageProvider";

// ─── Skeleton Card ───────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="rounded-2xl sm:rounded-[1.75rem] overflow-hidden bg-card border border-border flex flex-row sm:flex-col">
      <div className="skeleton w-[112px] min-h-[124px] sm:min-h-0 sm:w-full sm:h-44 shrink-0" />
      <div className="p-3 sm:p-4 flex-1 space-y-2.5">
        <div className="skeleton h-2.5 w-16 rounded-full" />
        <div className="skeleton h-4 w-3/4 rounded-full" />
        <div className="skeleton h-3 w-full rounded-full" />
        <div className="flex justify-between items-center pt-2">
          <div className="skeleton h-4 w-14 rounded-full sm:hidden" />
          <div className="skeleton h-8 w-24 rounded-xl ml-auto" />
        </div>
      </div>
    </div>
  );
}


type ExplorerItem = MenuItemRecord & { averageRating?: number; totalReviews?: number };

// ─── Main MenuExplorer ────────────────────────────────────────────
export default function MenuExplorer({
  showHero = false,
  showHeader = false,
  initialItems = null,
  initialCategories = null,
}: {
  showHero?: boolean;
  showHeader?: boolean;
  initialItems?: ExplorerItem[] | null;
  initialCategories?: CategoryRecord[] | null;
}) {
  const hasInitialData = initialItems !== null && initialCategories !== null;
  const [items, setItems] = useState<ExplorerItem[]>(initialItems ?? []);
  const [categories, setCategories] = useState<CategoryRecord[]>(initialCategories ?? []);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const paramCat = new URLSearchParams(window.location.search).get("category");
    if (paramCat) {
      setActiveCategory(paramCat);
    }
  }, []);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(!hasInitialData);
  const [selectedItem, setSelectedItem] = useState<MenuItemRecord | null>(null);
  
  const { locale, t } = useLanguage();

  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [filters, setFilters] = useState({
    vegetarian: false,
    vegan: false,
    spicy: false,
    sugarFree: false,
    minPrice: "",
    maxPrice: ""
  });

  const filterRef = useRef<HTMLDivElement>(null);
  const [filterSticky, setFilterSticky] = useState(false);

  // ── Load data (only if not pre-rendered from server) ──
  useEffect(() => {
    if (hasInitialData) return;

    const loadData = async () => {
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
        setMessage(t("menu.load_error"));
      } finally {
        setIsLoading(false);
      }
    };
    void loadData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasInitialData]);


  // ── Sticky filter detection ──
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setFilterSticky(!entry.isIntersecting),
      { rootMargin: "-80px 0px 0px 0px", threshold: 0 }
    );
    if (filterRef.current) observer.observe(filterRef.current);
    return () => observer.disconnect();
  }, []);

  // Helper to get localized category name
  const getCatName = (cat: CategoryRecord | string) => {
    if (typeof cat === "string") return cat;
    return locale === "am" && cat.nameAm ? cat.nameAm : cat.name;
  };

  // ── Filtering & Memoization ──
  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const minP = filters.minPrice ? parseFloat(filters.minPrice) : null;
    const maxP = filters.maxPrice ? parseFloat(filters.maxPrice) : null;

    return items.filter((item) => {
      const catNameEN = typeof item.category === "string" ? item.category : item.category.name;
      const catNameLocal =
        typeof item.category === "string"
          ? item.category
          : locale === "am" && item.category.nameAm
          ? item.category.nameAm
          : item.category.name;

      const matchesCat =
        activeCategory === "All" ||
        catNameEN === activeCategory ||
        catNameLocal === activeCategory;

      if (!matchesCat) return false;

      if (q.length > 0) {
        const itemNameLocal = locale === "am" && item.nameAm ? item.nameAm : item.name;
        const itemDescLocal =
          locale === "am" && item.descriptionAm ? item.descriptionAm : item.description || "";
        const matchesSearch =
          item.name.toLowerCase().includes(q) ||
          itemNameLocal.toLowerCase().includes(q) ||
          itemDescLocal.toLowerCase().includes(q) ||
          catNameLocal.toLowerCase().includes(q) ||
          catNameEN.toLowerCase().includes(q);
        if (!matchesSearch) return false;
      }

      if (filters.vegetarian && !item.vegetarian) return false;
      if (filters.vegan && !item.vegan) return false;
      if (filters.spicy && !item.spicy) return false;
      if (filters.sugarFree && !item.sugarFree) return false;
      if (minP !== null && !isNaN(minP) && item.price < minP) return false;
      if (maxP !== null && !isNaN(maxP) && item.price > maxP) return false;

      return true;
    });
  }, [items, activeCategory, search, locale, filters]);

  const allLabel = t("menu.all_categories");
  const filterCategories = useMemo(
    () => [allLabel, ...categories.map((c) => (locale === "am" && c.nameAm ? c.nameAm : c.name))],
    [allLabel, categories, locale]
  );
  const matchedActiveCat = categories.find((c) => c.name === activeCategory);
  const displayActiveCategory =
    activeCategory === "All"
      ? allLabel
      : matchedActiveCat
      ? getCatName(matchedActiveCat)
      : activeCategory;

  const groupedItems = useMemo(() => {
    const grouped: Record<string, ExplorerItem[]> = {};
    for (const item of filteredItems) {
      const catName =
        typeof item.category === "string"
          ? item.category
          : locale === "am" && item.category.nameAm
          ? item.category.nameAm
          : item.category.name;
      if (!grouped[catName]) grouped[catName] = [];
      grouped[catName].push(item);
    }
    return grouped;
  }, [filteredItems, locale]);

  const popularSearches = useMemo(
    () =>
      [...items]
        .sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0))
        .slice(0, 5)
        .map((item) => (locale === "am" && item.nameAm ? item.nameAm : item.name)),
    [items, locale]
  );

  return (
    <div id="menu-explorer" className="relative min-h-screen bg-background">
      {/* ── Hero ── (rendered only when requested) */}
      {showHero && <HeroSection mode="full" />}

      {/* ── Clean Compact Menu Page Header (when no Hero is displayed) ── */}
      {showHeader && !showHero && (
        <div className="pt-20 sm:pt-28 pb-1 sm:pb-2 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
          <p className={`text-[10px] sm:text-[11px] font-bold uppercase text-primary mb-1 ${locale === "am" ? "font-amharic tracking-normal" : "tracking-[0.22em]"}`}>
            {t("brand.full_name")}
          </p>
          <h1 className={`text-2xl sm:text-4xl font-bold text-foreground tracking-tight ${locale === "am" ? "font-amharic" : "font-playfair"}`}>
            {t("menu.our_menu")}
          </h1>
          <p className={`text-xs sm:text-sm text-muted-foreground mt-1 sm:mt-1.5 max-w-xl mx-auto ${locale === "am" ? "font-amharic" : ""}`}>
            {t("menu.menu_subtitle")}
          </p>
        </div>
      )}

      {/* ── Search & Filters Bar ── */}
      <div className="relative z-20 px-4 pt-4 sm:pt-6 pb-2 max-w-3xl mx-auto space-y-3 sm:space-y-4">
        <SearchBar 
          value={search} 
          onChange={setSearch} 
          popularSearches={popularSearches} 
          onFilterToggle={() => setShowAdvancedFilters(!showAdvancedFilters)}
          placeholder={t("menu.search_placeholder")}
        />
        
        <AnimatePresence>
          {showAdvancedFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="p-5 rounded-3xl bg-card border border-border shadow-xl space-y-5">
                
                {/* Properties */}
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">{t("menu.properties_diet")}</h4>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { key: 'vegetarian', label: t("menu.vegetarian"), color: 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30' },
                      { key: 'vegan', label: t("menu.vegan"), color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' },
                      { key: 'spicy', label: t("menu.spicy"), color: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30' },
                    ].map(prop => (
                      <button
                        key={prop.key}
                        onClick={() => setFilters({ ...filters, [prop.key]: !filters[prop.key as keyof typeof filters] })}
                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          filters[prop.key as keyof typeof filters] 
                            ? prop.color 
                            : 'bg-secondary border-border text-muted-foreground hover:text-foreground hover:bg-secondary/70'
                        }`}
                      >
                        {prop.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price */}
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">{t("menu.price_range")}</h4>
                  <div className="flex items-center gap-4">
                    <div className="relative flex-1">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-[10px]">ETB</span>
                      <input 
                        type="number" 
                        placeholder={t("menu.min")}
                        value={filters.minPrice}
                        onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                        className="w-full bg-background border border-border rounded-xl py-2 pl-10 pr-3 text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 text-sm"
                      />
                    </div>
                    <span className="text-muted-foreground">-</span>
                    <div className="relative flex-1">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-[10px]">ETB</span>
                      <input 
                        type="number" 
                        placeholder={t("menu.max")}
                        value={filters.maxPrice}
                        onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                        className="w-full bg-background border border-border rounded-xl py-2 pl-10 pr-3 text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 text-sm"
                      />
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Sticky Filter Bar ── */}
      <div ref={filterRef} />
      <div
        className={`sticky top-16 md:top-20 z-30 transition-all duration-300 ${
          filterSticky ? "shadow-lg bg-background/95 backdrop-blur-2xl border-b border-border" : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 sm:py-3">
          <FilterBar
            categories={filterCategories}
            activeCategory={displayActiveCategory}
            onSelect={(cat) => {
              if (cat === allLabel) setActiveCategory("All");
              else {
                // map back to English name for filtering
                const matched = categories.find(c => getCatName(c) === cat);
                setActiveCategory(matched ? matched.name : cat);
              }
            }}
          />
        </div>
      </div>

      {/* ── Toast notification ── */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: 20, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 20, x: "-50%" }}
            className="fixed bottom-24 sm:bottom-36 left-1/2 z-50 max-w-[90vw] flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl shadow-xl bg-card/95 backdrop-blur-xl border border-primary/30"
          >
            <Sparkles className="w-4 h-4 text-primary flex-shrink-0" />
            <span className={`text-xs sm:text-sm text-foreground text-center sm:whitespace-nowrap ${locale === "am" ? "font-amharic" : ""}`}>
              {message}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Menu Content Grid ── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-4 pb-28 sm:pb-40">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 mt-3 sm:mt-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div
              className="w-20 h-20 rounded-3xl flex items-center justify-center mb-5 bg-primary/10 border border-primary/20"
            >
              <span className="text-4xl">🍽️</span>
            </div>
            <p className={`font-semibold text-muted-foreground mb-2 ${locale === "am" ? "font-amharic" : ""}`}>
              {t("menu.nothing_found")}
            </p>
            <p className={`text-sm text-muted-foreground/80 ${locale === "am" ? "font-amharic" : ""}`}>
              {t("menu.try_different")}
            </p>
          </motion.div>
        ) : (
          <div className="space-y-8 sm:space-y-12 mt-4 sm:mt-6">
            {Object.entries(groupedItems).map(([category, categoryItems]) => (
              <section key={category}>
                {/* Section Header */}
                <div className="flex items-center gap-3 sm:gap-4 mb-3.5 sm:mb-6">
                  <div>
                    <h2
                      className={`text-xl sm:text-3xl font-bold text-foreground tracking-tight ${locale === "am" ? "font-amharic" : "font-playfair"}`}
                    >
                      {category}
                    </h2>
                    <p className={`text-xs text-muted-foreground mt-0.5 ${locale === "am" ? "font-amharic" : ""}`}>
                      {categoryItems.length} {categoryItems.length !== 1 ? t("menu.curated_dishes") : t("menu.curated_dish")}
                    </p>
                  </div>
                  <div className="flex-1 h-px bg-gradient-to-r from-brand-500/20 to-transparent" />
                </div>

                {/* Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
                  {categoryItems.map((item, i) => (
                    <MenuCard
                      key={item.id}
                      item={item}
                      onViewDetails={setSelectedItem}
                      index={i}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      {/* ── Item Detail Modal ── */}
      {selectedItem && (
        <MenuItemDetail
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}

      {/* ── Bottom Navigation ── */}
      <BottomNavigation />
    </div>
  );
}
