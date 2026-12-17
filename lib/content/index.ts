import { loadContent, type ContentBundle } from "./load";
import type { CategorySlug, Product, Review } from "./schema";

export * from "./schema";

// Bản build: đọc 1 lần. Khi dev: đọc lại mỗi lần để sửa content thấy ngay.
let cached: ContentBundle | null = null;
export function content(): ContentBundle {
  if (process.env.NODE_ENV !== "production") return loadContent();
  return (cached ??= loadContent());
}

export const getSite = () => content().site;
export const getCategories = () => content().categories;
export const getCategory = (slug: string) => content().categories.find((c) => c.slug === slug);
export const getProducts = () => content().products;
export const getProduct = (slug: string) => content().products.find((p) => p.slug === slug);
export const getProductsByCategory = (slug: CategorySlug) =>
  content().products.filter((p) => p.category === slug);
export const getStories = () => content().stories;
export const getStory = (slug: string) => content().stories.find((s) => s.slug === slug);
export const getStoryOfMonth = () => content().stories.find((s) => s.storyOfMonth) ?? content().stories[0];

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

export function getTickerQuotes(): { text: string; slug?: string }[] {
  const fromProducts = content()
    .products.filter((p: Product) => p.featured && p.tickerQuote)
    .map((p) => ({ text: p.tickerQuote!, slug: p.slug }));
  return fromProducts.length ? fromProducts : content().site.tickerFallback.map((text) => ({ text }));
}

export function toCard(p: Product): import("./schema").CardProduct {
  const { body, ...rest } = p;
  void body;
  return rest;
}
export const getCardProducts = () => content().products.map(toCard);
