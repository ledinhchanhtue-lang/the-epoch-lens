/**
 * Nhãn giao diện — lưu trong content/ui/{vi,en}.json để chủ shop sửa được qua /admin.
 * Kiểu dữ liệu lấy theo bản tiếng Việt; bản tiếng Anh phải có đủ các khoá (kiểm tra khi build).
 */
import type viDict from "../../content/ui/vi.json";
import { DEFAULT_LANG, localePath, type Lang } from "./config";

export type UiDict = typeof viDict;

/** Thay {tên} trong câu bằng giá trị: fill("Còn {n} suất", { n: 3 }) → "Còn 3 suất" */
export function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Định dạng thủ công để server và trình duyệt ra cùng một chuỗi (tránh lệch hydration do ICU). */
export function formatVnd(n: number, lang: Lang = DEFAULT_LANG) {
  const sign = n < 0 ? "−" : "";
  const sep = lang === "en" ? "," : ".";
  return `${sign}${String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, sep)} ₫`;
}

/** "2027-02" → "T02/2027" | "Feb 2027" */
export function formatEta(month: string, lang: Lang = DEFAULT_LANG) {
  const [y, m] = month.split("-");
  return lang === "en" ? `${MONTHS_EN[Number(m) - 1]} ${y}` : `T${m}/${y}`;
}

/** "2026-12-01" → "01/12/2026" | "Dec 1, 2026" */
export function formatDate(date: string, lang: Lang = DEFAULT_LANG) {
  const [y, m, d] = date.split("-");
  return lang === "en" ? `${MONTHS_EN[Number(m) - 1]} ${Number(d)}, ${y}` : `${d}/${m}/${y}`;
}

/** Bộ công cụ dịch dùng chung cho server component và client component */
export function makeI18n(lang: Lang, t: UiDict) {
  return {
    lang,
    t,
    fill,
    /** Đường dẫn nội bộ theo ngôn ngữ hiện tại */
    href: (path: string) => localePath(lang, path),
    vnd: (n: number) => formatVnd(n, lang),
    eta: (month: string) => formatEta(month, lang),
    date: (d: string) => formatDate(d, lang),
  };
}
export type I18n = ReturnType<typeof makeI18n>;
