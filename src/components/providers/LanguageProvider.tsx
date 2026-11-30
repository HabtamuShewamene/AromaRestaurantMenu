"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import en from "../../../messages/en.json";
import am from "../../../messages/am.json";

type Locale = "en" | "am";

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const dictionaries = {
  en,
  am,
};

function resolveKey(dict: any, key: string): string {
  const keys = key.split(".");
  let value = dict;
  for (const k of keys) {
    if (value === undefined || value === null) return key;
    value = value[k];
  }
  return typeof value === "string" ? value : key;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    try {
      const savedLocale = localStorage.getItem("aroma-locale") as Locale;
      if (savedLocale === "en" || savedLocale === "am") {
        setLocaleState(savedLocale);
      }
    } catch {
      // localStorage unavailable in certain browser privacy modes
    }
  }, []);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    try {
      localStorage.setItem("aroma-locale", newLocale);
    } catch {
      // ignore
    }
  };

  const t = (key: string): string => {
    const dict = dictionaries[locale] || dictionaries.en;
    const res = resolveKey(dict, key);
    if (res === key && locale !== "en") {
      // Fallback to English if translation key missing in Amharic
      return resolveKey(dictionaries.en, key);
    }
    return res;
  };

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    return {
      locale: "en" as Locale,
      setLocale: () => {},
      t: (key: string) => resolveKey(en, key),
    };
  }
  return context;
}
