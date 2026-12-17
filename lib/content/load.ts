/**
 * Đọc & kiểm tra toàn bộ nội dung trong /content.
 * Không phụ thuộc Next.js để script `npm run validate:content` dùng lại được.
 * Nội dung sai → ném ContentError liệt kê từng lỗi theo file và field → build dừng.
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { z } from "zod";
import {
  categorySchema,
  productSchema,
  reviewSchema,
  siteSchema,
  storySchema,
  CATEGORY_SLUGS,
  type Category,
  type Product,
  type Review,
  type Site,
  type Story,
} from "./schema";

export type ContentBundle = {
  site: Site;
  categories: Category[];
  products: Product[];
  stories: Story[];
  reviews: Review[];
};

export class ContentError extends Error {
  constructor(public problems: string[]) {
    super(`Nội dung không hợp lệ (${problems.length} lỗi):\n${problems.map((p) => `  • ${p}`).join("\n")}`);
    this.name = "ContentError";
  }
}

/** Đường dẫn chỉ trỏ vào content/ và public/ để bản build không kéo cả dự án vào server bundle */
const inContent = (file: string) => path.join(process.cwd(), "content", file.replace(/^content\//, ""));
const inPublic = (src: string) => path.join(process.cwd(), "public", src);
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function issues(file: string, error: z.ZodError): string[] {
  return error.issues.map((i) => `${file} → ${i.path.length ? i.path.join(".") : "(gốc)"}: ${i.message}`);
}

function readJson(file: string, problems: string[]): unknown {
  try {
    return JSON.parse(fs.readFileSync(inContent(file), "utf8"));
  } catch (e) {
    problems.push(`${file} → không đọc được JSON: ${(e as Error).message}`);
    return undefined;
  }
}

function readMdxDir<S extends z.ZodType>(dir: string, schema: S, problems: string[]) {
  const out: { slug: string; data: z.output<S>; body: string }[] = [];
  for (const name of fs.readdirSync(inContent(dir)).sort()) {
    if (!name.endsWith(".mdx")) continue;
    const file = `${dir}/${name}`;
    const slug = name.replace(/\.mdx$/, "");
    if (!SLUG_RE.test(slug)) {
      problems.push(`${file} → tên file phải là slug không dấu (vd: nguoi-tang-hinh.mdx)`);
      continue;
    }
    const { data, content } = matter(fs.readFileSync(inContent(file), "utf8"));
    const parsed = schema.safeParse(data);
    if (!parsed.success) problems.push(...issues(file, parsed.error));
    else out.push({ slug, data: parsed.data, body: content.trim() });
  }
  return out;
}

function readingMinutes(body: string) {
  return Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 220));
}

export function loadContent(): ContentBundle {
  const problems: string[] = [];

  const siteRaw = readJson("content/site.json", problems);
  const siteParsed = siteSchema.safeParse(siteRaw);
  if (!siteParsed.success) problems.push(...issues("content/site.json", siteParsed.error));

  const catRaw = readJson("content/categories.json", problems);
  const catParsed = categorySchema.array().safeParse(catRaw);
  if (!catParsed.success) problems.push(...issues("content/categories.json", catParsed.error));
  const categories = (catParsed.data ?? []).sort((a, b) => a.order - b.order);
  for (const s of CATEGORY_SLUGS) {
    const n = categories.filter((c) => c.slug === s).length;
    if (catParsed.success && n !== 1) problems.push(`content/categories.json → danh mục "${s}" phải xuất hiện đúng 1 lần`);
  }

  const products: Product[] = readMdxDir("content/products", productSchema, problems).map((p) => ({
    ...p.data,
    slug: p.slug,
    body: p.body,
  }));
  const stories: Story[] = readMdxDir("content/stories", storySchema, problems)
    .map((s) => ({ ...s.data, slug: s.slug, body: s.body, readingMinutes: readingMinutes(s.body) }))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  const revRaw = readJson("content/reviews.json", problems);
  const revParsed = reviewSchema.array().safeParse(revRaw);
  if (!revParsed.success) problems.push(...issues("content/reviews.json", revParsed.error));
  const reviews = revParsed.data ?? [];

  // ── Tham chiếu chéo ──
  const productSlugs = new Set(products.map((p) => p.slug));
  const storySlugs = new Set(stories.map((s) => s.slug));
  for (const p of products)
    for (const s of p.relatedStories)
      if (!storySlugs.has(s)) problems.push(`content/products/${p.slug}.mdx → relatedStories: không có câu chuyện "${s}"`);
  for (const s of stories)
    for (const p of s.products)
      if (!productSlugs.has(p)) problems.push(`content/stories/${s.slug}.mdx → products: không có sản phẩm "${p}"`);
  reviews.forEach((r, i) => {
    if (!productSlugs.has(r.productSlug))
      problems.push(`content/reviews.json → [${i}].productSlug: không có sản phẩm "${r.productSlug}"`);
  });
  if (stories.filter((s) => s.storyOfMonth).length > 1)
    problems.push("content/stories → chỉ được 1 câu chuyện có storyOfMonth: true");

  // ── File media phải tồn tại trong /public ──
  const need = (file: string, src: string | undefined) => {
    if (src && !fs.existsSync(inPublic(src))) problems.push(`${file} → thiếu file media public${src}`);
  };
  for (const p of products) {
    const f = `content/products/${p.slug}.mdx`;
    p.media.forEach((m) => (need(f, m.src), need(f, m.poster)));
    p.journey?.forEach((j) => need(f, j.media));
  }
  for (const s of stories) need(`content/stories/${s.slug}.mdx`, s.cover);
  for (const c of categories) need("content/categories.json", c.cover);
  for (const r of reviews) r.media.forEach((m) => need("content/reviews.json", m.src));
  if (siteParsed.success) {
    need("content/site.json", siteParsed.data.heroVideo);
    need("content/site.json", siteParsed.data.heroPoster);
  }

  if (problems.length) throw new ContentError(problems);
  return { site: siteParsed.data!, categories, products, stories, reviews };
}
