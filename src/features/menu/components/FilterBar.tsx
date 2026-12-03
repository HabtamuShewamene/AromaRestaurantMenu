"use client";

import { motion } from "framer-motion";
import { UtensilsCrossed, Coffee, BedDouble, Layers } from "lucide-react";

type FilterBarProps = {
  categories: string[];
  activeCategory: string;
  onSelect: (category: string) => void;
};

// Map common category names to icons
const getCategoryIcon = (name: string) => {
  const lower = name.toLowerCase();
  if (lower === "all") return Layers;
  if (lower.includes("drink") || lower.includes("beverage") || lower.includes("coffee")) return Coffee;
  if (lower.includes("room") || lower.includes("service")) return BedDouble;
  return UtensilsCrossed;
};

export default function FilterBar({
  categories,
  activeCategory,
  onSelect,
}: FilterBarProps) {
  return (
    <div className="relative">
      <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar">
        {categories.map((category) => {
          const isActive = category === activeCategory;
          const Icon = getCategoryIcon(category);

          return (
            <motion.button
              key={category}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => onSelect(category)}
              className={`relative flex-shrink-0 flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer ${
                isActive
                  ? "bg-primary text-primary-foreground font-bold shadow-sm shadow-primary/30"
                  : "bg-card text-muted-foreground border border-border hover:border-primary/40 hover:text-foreground"
              }`}
              whileTap={{ scale: 0.95 }}
            >
              <Icon
                className="w-3.5 h-3.5"
                strokeWidth={isActive ? 2 : 1.5}
              />
              <span className="whitespace-nowrap">{category}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
