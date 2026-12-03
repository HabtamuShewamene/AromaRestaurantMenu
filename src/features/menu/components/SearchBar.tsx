"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Search, SlidersHorizontal, History, TrendingUp, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  onFilterToggle?: () => void;
  placeholder?: string;
  popularSearches?: string[];
  showSuggestions?: boolean;
};

export default function SearchBar({
  value,
  onChange,
  onFilterToggle,
  placeholder,
  popularSearches = [],
  showSuggestions = true,
}: SearchBarProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const { locale, t } = useLanguage();
  const resolvedPlaceholder = placeholder || t("menu.search_placeholder");

  useEffect(() => {
    const saved = localStorage.getItem("recentSearches");
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch {
        // ignore parse error
      }
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (searchTerm: string) => {
    onChange(searchTerm);
    if (!searchTerm.trim()) return;
    
    const updated = [searchTerm.trim(), ...recentSearches.filter(s => s.toLowerCase() !== searchTerm.toLowerCase())].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem("recentSearches", JSON.stringify(updated));
    setIsFocused(false);
  };

  const clearRecent = () => {
    setRecentSearches([]);
    localStorage.removeItem("recentSearches");
  };

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full z-30"
    >
      <div
        className={`flex items-center gap-2.5 sm:gap-3 rounded-2xl px-3.5 py-2.5 sm:px-5 sm:py-3.5 transition-all duration-300 bg-card border shadow-xs backdrop-blur-xl ${
          isFocused ? "border-primary ring-2 ring-primary/20 shadow-md" : "border-border hover:border-primary/40"
        }`}
      >
        {/* Search icon */}
        <div className="flex-shrink-0">
          <Search className={`w-4 h-4 sm:w-5 sm:h-5 transition-colors ${isFocused ? 'text-primary' : 'text-muted-foreground'}`} strokeWidth={1.5} />
        </div>

        {/* Input */}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSearch(value);
            }
          }}
          placeholder={resolvedPlaceholder}
          className="flex-1 min-w-0 bg-transparent text-foreground placeholder:text-muted-foreground text-base sm:text-sm font-medium outline-none"
        />

        {/* Clear icon */}
        {value && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={() => onChange("")}
            className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </motion.button>
        )}

        {onFilterToggle && (
          <>
            {/* Divider */}
            <div className="w-px h-5 bg-border flex-shrink-0 mx-1" />

            {/* Filter button */}
            <button
              type="button"
              onClick={onFilterToggle}
              aria-label="Toggle Filters"
              className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-xl bg-primary/10 border border-primary/20 hover:bg-primary/20 transition-all cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-primary" />
            </button>
          </>
        )}
      </div>

      {/* Search Dropdown */}
      <AnimatePresence>
        {showSuggestions && isFocused && (recentSearches.length > 0 || popularSearches.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 right-0 mt-2 p-4 rounded-2xl border border-border bg-card/95 backdrop-blur-2xl shadow-2xl overflow-hidden z-50"
          >
            {recentSearches.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5" /> {t("menu.recent")}
                  </h4>
                  <button onClick={clearRecent} className="text-[10px] text-muted-foreground/70 hover:text-foreground uppercase cursor-pointer">{t("menu.clear")}</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((term, i) => (
                    <button
                      key={i}
                      onMouseDown={(e) => {
                        e.preventDefault(); // Prevents input onBlur
                        handleSearch(term);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-secondary border border-border text-sm text-muted-foreground hover:bg-secondary/70 hover:text-foreground transition-colors cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {popularSearches.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-primary uppercase tracking-wider flex items-center gap-1.5 mb-2">
                  <TrendingUp className="w-3.5 h-3.5" /> {t("menu.popular")}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {popularSearches.map((term, i) => (
                    <button
                      key={i}
                      onMouseDown={(e) => {
                        e.preventDefault(); // Prevents input onBlur
                        handleSearch(term);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20 text-sm text-primary hover:bg-primary/20 transition-colors cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
