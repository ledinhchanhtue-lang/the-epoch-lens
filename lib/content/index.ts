import type { Lang } from "../i18n/config";
import { loadContent, type ContentBundle } from "./load";
import type { CategorySlug, Product, Review } from "./schema";

export * from "./schema";
export type { ContentBundle } from "./load";
export type { UiDict } from "../i18n/ui";

// Bản build: đọc 1 lần. Khi dev: đọc lại mỗi lần để sửa content thấy ngay.
let cached: Record<Lang, ContentBundle> | null = null;
export function content(lang: Lang = "vi"): ContentBundle {
  if (process.env.NODE_ENV !== "production") return loadContent()[lang];
  return (cached ??= loadContent())[lang];
}

export const getSettings = () => content().settings;
export const getText = (lang: Lang) => content(lang).text;
export const getUi = (lang: Lang) => content(lang).ui;
export const getCategories = (lang: Lang) => content(lang).categories;
export const getCategory = (lang: Lang, slug: string) => content(lang).categories.find((c) => c.slug === slug);
export const getProducts = (lang: Lang) => content(lang).products;
export const getProduct = (lang: Lang, slug: string) => content(lang).products.find((p) => p.slug === slug);
export const getProductsByCategory = (lang: Lang, slug: CategorySlug) =>
  content(lang).products.filter((p) => p.category === slug);
export const getStories = (lang: Lang) => content(lang).stories;
export const getStory = (lang: Lang, slug: string) => content(lang).stories.find((s) => s.slug === slug);
export const getStoryOfMonth = (lang: Lang) =>
  content(lang).stories.find((s) => s.storyOfMonth) ?? content(lang).stories[0];

/** Review có ảnh/video xếp trước, rồi theo số sao, rồi mới nhất */
export function sortReviews(list: Review[]) {
  return [...list].sort(
    (a, b) =>
      Number(b.media.length > 0) - Number(a.media.length > 0) ||
      b.rating - a.rating ||
      b.date.localeCompare(a.date),
  );
}
export const getReviews = (productSlug?: string) =>
  sortReviews(content().reviews.filter((r) => !productSlug || r.productSlug === productSlug));

export function getTickerQuotes(lang: Lang): { text: string; slug?: string }[] {
  const c = content(lang);
  const fromProducts = c.products
    .filter((p: Product) => p.featured && p.tickerQuote)
    .map((p) => ({ text: p.tickerQuote!, slug: p.slug }));
  return fromProducts.length ? fromProducts : c.text.ticker.map((text) => ({ text }));
}

export function toCard(p: Product): import("./schema").CardProduct {
  const { body, ...rest } = p;
  void body;
  return rest;
}
export const getCardProducts = (lang: Lang) => content(lang).products.map(toCard);
