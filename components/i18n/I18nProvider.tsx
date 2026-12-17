"use client";

import { createContext, useContext, useMemo } from "react";
import type { Lang } from "@/lib/i18n/config";
import { makeI18n, type I18n, type UiDict } from "@/lib/i18n/ui";

const Ctx = createContext<I18n | null>(null);

/** Đặt ở layout gốc: mọi client component đọc ngôn ngữ + nhãn giao diện qua useI18n() */
export function I18nProvider({ lang, ui, children }: { lang: Lang; ui: UiDict; children: React.ReactNode }) {
  const value = useMemo(() => makeI18n(lang, ui), [lang, ui]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n(): I18n {
  const v = useContext(Ctx);
  if (!v) throw new Error("useI18n() phải nằm trong <I18nProvider>");
  return v;
}
