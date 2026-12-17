/** Cấu hình ngôn ngữ — không phụ thuộc Next.js để dùng được ở mọi nơi (server, client, script). */
export const LOCALES = ["vi", "en"] as const;
export type Lang = (typeof LOCALES)[number];
export const DEFAULT_LANG: Lang = "vi";

export const hasLocale = (x: unknown): x is Lang => typeof x === "string" && (LOCALES as readonly string[]).includes(x);

/** Tiếng Việt giữ đường dẫn gọn (/cua-hang), tiếng Anh có tiền tố (/en/cua-hang). */
export function localePath(lang: Lang, path: string) {
  if (lang === DEFAULT_LANG) return path;
  return path === "/" ? `/${lang}` : `/${lang}${path}`;
}

/** Bỏ tiền tố ngôn ngữ khỏi đường dẫn trình duyệt: "/en/cua-hang" → "/cua-hang" */
export function stripLocale(pathname: string) {
  for (const l of LOCALES) {
    if (pathname === `/${l}`) return "/";
    if (pathname.startsWith(`/${l}/`)) return pathname.slice(l.length + 1);
  }
  return pathname;
}

export const LANG_LABEL: Record<Lang, { short: string; name: string }> = {
  vi: { short: "VI", name: "Tiếng Việt" },
  en: { short: "EN", name: "English" },
};
