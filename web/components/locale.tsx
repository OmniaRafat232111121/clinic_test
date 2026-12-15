"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { copy, type Copy, type Locale } from "@/lib/i18n";

type LocaleValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Copy;
  ready: boolean;
};

const LocaleContext = createContext<LocaleValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("ar");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("clinic-locale");
    if (saved === "en" || saved === "ar") setLocaleState(saved);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    document.title = copy[locale].metaTitle;
    localStorage.setItem("clinic-locale", locale);
  }, [locale, ready]);

  return (
    <LocaleContext.Provider value={{ locale, setLocale: setLocaleState, t: copy[locale], ready }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useLocale must be used inside LocaleProvider");
  return value;
}
