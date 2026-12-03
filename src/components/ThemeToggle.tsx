"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { theme, setTheme, systemTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="w-9 h-9 md:w-10 md:h-10" />;
  }

  const currentTheme = theme === "system" ? systemTheme : theme;

  return (
    <button
      onClick={() => setTheme(currentTheme === "dark" ? "light" : "dark")}
      className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-xl bg-secondary/70 border border-border text-muted-foreground hover:text-foreground hover:border-primary/40 transition-all duration-200 cursor-pointer"
      aria-label="Toggle theme"
    >
      {currentTheme === "dark" ? (
        <Sun className="h-[17px] w-[17px] md:h-[18px] md:w-[18px]" />
      ) : (
        <Moon className="h-[17px] w-[17px] md:h-[18px] md:w-[18px]" />
      )}
    </button>
  );
}
