import { notFound } from "next/navigation";
import { getUi } from "../content";
import { hasLocale, type Lang } from "./config";
import { makeI18n } from "./ui";

/** Server component: lấy bộ dịch theo ngôn ngữ của route ([lang]) */
export function getI18n(lang: Lang) {
  return makeI18n(lang, getUi(lang));
}

/** Đọc params.lang của route và chặn ngôn ngữ lạ */
export async function langOf(params: Promise<{ lang: string }>): Promise<Lang> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return lang;
}
