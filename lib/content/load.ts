/**
 * Đọc & kiểm tra toàn bộ nội dung trong /content.
 * Không phụ thuộc Next.js để script `npm run validate:content` (và trang /admin) dùng lại được.
 * Nội dung sai → ném ContentError liệt kê từng lỗi theo file và field → build dừng.
 *
 * Cấu trúc:
 *   content/settings.json          cài đặt shop (tên, liên hệ, phí ship…) — chung cho mọi ngôn ngữ
 *   content/text/{vi,en}.json      câu chữ các trang
 *   content/ui/{vi,en}.json        nhãn giao diện (nút, thông báo lỗi…)
 *   content/categories.json        danh mục (tiếng Việt) + content/en/categories.json (bản dịch)
 *   content/products/*.mdx         sản phẩm (tiếng Việt) + content/en/products/*.mdx (bản dịch phần chữ)
 *   content/stories/*.mdx          câu chuyện (tiếng Việt) + content/en/stories/*.mdx
 *   content/reviews.json           đánh giá (giữ nguyên ngôn ngữ khách viết)
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { z } from "zod";
import { LOCALES, type Lang } from "../i18n/config";
import {
  categoryEnSchema,
  categorySchema,
  productEnSchema,
  productSchema,
  reviewSchema,
  settingsSchema,
  siteTextSchema,
  storyEnSchema,
  storySchema,
  CATEGORY_SLUGS,
  type Category,
  type CategoryEn,
  type Product,
  type ProductEn,
  type Review,
  type Settings,
  type SiteText,
  type Story,
  type StoryEn,
} from "./schema";
import type { UiDict } from "../i18n/ui";

/** Nội dung đã ghép sẵn cho một ngôn ngữ */
export type ContentBundle = {
  lang: Lang;
  settings: Settings;
  text: SiteText;
  ui: UiDict;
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

/**
 * Nguồn đọc nội dung. Mặc định là ổ đĩa (build, dev); trang /admin dùng nguồn trong bộ nhớ
 * (bản trên GitHub + thay đổi chưa lưu) để kiểm tra trước khi lưu — cùng một bộ quy tắc.
 * Mọi đường dẫn tính từ gốc dự án: "content/…" cho nội dung, "/media/…" cho file trong public/.
 */
export type ContentSource = {
  /** Nội dung file, hoặc undefined nếu không có */
  read(file: string): string | undefined;
  /** Tên các file (không gồm thư mục con) trong một thư mục content/… */
  list(dir: string): string[];
  /** File media /media/… có tồn tại trong public/ không */
  hasPublic(src: string): boolean;
};

/** Đường dẫn chỉ trỏ vào content/ và public/ để bản build không kéo cả dự án vào server bundle */
const inContent = (file: string) => path.join(process.cwd(), "content", file.replace(/^content\//, ""));
const inPublic = (src: string) => path.join(process.cwd(), "public", src);

export const diskSource: ContentSource = {
  read: (file) => (fs.existsSync(inContent(file)) ? fs.readFileSync(inContent(file), "utf8") : undefined),
  list: (dir) => (fs.existsSync(inContent(dir)) ? fs.readdirSync(inContent(dir)) : []),
  hasPublic: (src) => fs.existsSync(inPublic(src)),
};

/** Nguồn trong bộ nhớ: files = { "content/…": nội dung }, media = tập đường dẫn "/media/…" */
export function memorySource(files: Map<string, string>, media: Set<string>): ContentSource {
  return {
    read: (file) => files.get(file),
    list: (dir) => {
      const prefix = dir.endsWith("/") ? dir : `${dir}/`;
      return [...files.keys()].filter((f) => f.startsWith(prefix) && !f.slice(prefix.length).includes("/")).map((f) => f.slice(prefix.length));
    },
    hasPublic: (src) => media.has(src),
  };
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function issues(file: string, error: z.ZodError): string[] {
  return error.issues.map((i) => `${file} → ${i.path.length ? i.path.join(".") : "(gốc)"}: ${i.message}`);
}

function readJson(src: ContentSource, file: string, problems: string[], optional = false): unknown {
  const raw = src.read(file);
  if (raw === undefined) {
    if (!optional) problems.push(`${file} → thiếu file`);
    return undefined;
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    problems.push(`${file} → không đọc được JSON: ${(e as Error).message}`);
    return undefined;
  }
}

function parseJson<S extends z.ZodType>(src: ContentSource, file: string, schema: S, problems: string[], optional = false) {
  const raw = readJson(src, file, problems, optional);
  if (raw === undefined) return undefined;
  const parsed = schema.safeParse(raw);
  if (!parsed.success) problems.push(...issues(file, parsed.error));
  return parsed.success ? (parsed.data as z.output<S>) : undefined;
}

function readMdxDir<S extends z.ZodType>(src: ContentSource, dir: string, schema: S, problems: string[]) {
  const out: { slug: string; data: z.output<S>; body: string }[] = [];
  for (const name of src.list(dir).sort()) {
    if (!name.endsWith(".mdx")) continue;
    const file = `${dir}/${name}`;
    const slug = name.replace(/\.mdx$/, "");
    if (!SLUG_RE.test(slug)) {
      problems.push(`${file} → tên file phải là slug không dấu (vd: nguoi-tang-hinh.mdx)`);
      continue;
    }
    let data: Record<string, unknown>, content: string;
    try {
      // không dùng cache của gray-matter: nguồn trong bộ nhớ có thể đổi giữa hai lần đọc
      ({ data, content } = matter(src.read(file) ?? "", {}));
    } catch (e) {
      problems.push(`${file} → phần đầu (frontmatter) sai cú pháp: ${(e as Error).message}`);
      continue;
    }
    const parsed = schema.safeParse(data);
    if (!parsed.success) problems.push(...issues(file, parsed.error));
    else out.push({ slug, data: parsed.data, body: content.trim() });
  }
  return out;
}

function readingMinutes(body: string) {
  return Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 220));
}

/** Bản tiếng Anh phải có đủ các khoá như bản tiếng Việt, mọi giá trị là chữ không rỗng */
function sameShape(file: string, ref: unknown, val: unknown, at: string, problems: string[]) {
  if (typeof ref === "string") {
    if (typeof val !== "string" || !val.trim()) problems.push(`${file} → ${at || "(gốc)"}: thiếu nội dung`);
    return;
  }
  if (Array.isArray(ref)) {
    if (!Array.isArray(val)) return void problems.push(`${file} → ${at}: phải là danh sách`);
    ref.forEach((r, i) => sameShape(file, r, val[i], at ? `${at}.${i}` : String(i), problems));
    return;
  }
  if (ref && typeof ref === "object") {
    if (!val || typeof val !== "object") return void problems.push(`${file} → ${at || "(gốc)"}: thiếu nhóm`);
    for (const [k, r] of Object.entries(ref)) sameShape(file, r, (val as Record<string, unknown>)[k], at ? `${at}.${k}` : k, problems);
  }
}

// ───────────────────────── Ghép bản dịch ─────────────────────────

function localizeProduct(p: Product, en: { data: ProductEn; body: string } | undefined): Product {
  if (!en) return p;
  const t = en.data;
  return {
    ...p,
    name: t.name,
    hook: t.hook,
    tickerQuote: t.tickerQuote ?? p.tickerQuote,
    media: p.media.map((m, i) => ({ ...m, alt: t.mediaAlt?.[i] ?? m.alt })),
    specs: p.specs && { ...p.specs, ...Object.fromEntries(Object.entries(t.specs ?? {}).filter(([, v]) => v)) },
    options: p.options.map((o) => {
      const ot = t.options?.find((x) => x.id === o.id);
      if (!ot) return o;
      const base = o.type === "select" ? { ...o, label: ot.label } : { ...o, label: ot.label, help: ot.help ?? o.help };
      return o.type === "select"
        ? { ...base, type: "select" as const, choices: o.choices.map((c, i) => ({ ...c, display: ot.choices?.[i] ?? c.label })) }
        : base;
    }) as Product["options"],
    journey: p.journey?.map((j, i) => ({ ...j, ...(t.journey?.[i] ?? {}) })),
    historical: p.historical && t.historical ? { ...p.historical, ...t.historical } : p.historical,
    tags: t.tags ?? p.tags,
    body: en.body || p.body,
  };
}

function localizeStory(s: Story, en: { data: StoryEn; body: string } | undefined): Story {
  if (!en) return s;
  return { ...s, ...en.data, body: en.body || s.body, readingMinutes: readingMinutes(en.body || s.body) };
}

function localizeCategory(c: Category, en: CategoryEn | undefined): Category {
  return en ? { ...c, subtitle: en.subtitle, intro: en.intro, coverAlt: en.coverAlt } : c;
}

// ───────────────────────── Đọc toàn bộ ─────────────────────────

export function loadContent(src: ContentSource = diskSource): Record<Lang, ContentBundle> {
  const problems: string[] = [];

  const settings = parseJson(src, "content/settings.json", settingsSchema, problems);
  const text = {
    vi: parseJson(src, "content/text/vi.json", siteTextSchema, problems),
    en: parseJson(src, "content/text/en.json", siteTextSchema, problems),
  };
  const uiVi = readJson(src, "content/ui/vi.json", problems) as UiDict | undefined;
  const uiEn = readJson(src, "content/ui/en.json", problems) as UiDict | undefined;
  if (uiVi) sameShape("content/ui/vi.json", uiVi, uiVi, "", problems);
  if (uiVi && uiEn) sameShape("content/ui/en.json", uiVi, uiEn, "", problems);

  const catParsed = parseJson(src, "content/categories.json", categorySchema.array(), problems);
  const categories = (catParsed ?? []).sort((a, b) => a.order - b.order);
  if (catParsed)
    for (const s of CATEGORY_SLUGS)
      if (categories.filter((c) => c.slug === s).length !== 1)
        problems.push(`content/categories.json → danh mục "${s}" phải xuất hiện đúng 1 lần`);
  const catEn = parseJson(src, "content/en/categories.json", categoryEnSchema.array(), problems, true) ?? [];

  const products: Product[] = readMdxDir(src, "content/products", productSchema, problems).map((p) => ({
    ...p.data,
    slug: p.slug,
    body: p.body,
  }));
  const stories: Story[] = readMdxDir(src, "content/stories", storySchema, problems)
    .map((s) => ({ ...s.data, slug: s.slug, body: s.body, readingMinutes: readingMinutes(s.body) }))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  const reviews = parseJson(src, "content/reviews.json", reviewSchema.array(), problems) ?? [];

  // ── Bản dịch tiếng Anh: phải khớp bản gốc ──
  const productsEn = new Map(readMdxDir(src, "content/en/products", productEnSchema, problems).map((p) => [p.slug, p]));
  const storiesEn = new Map(readMdxDir(src, "content/en/stories", storyEnSchema, problems).map((s) => [s.slug, s]));
  for (const [slug, en] of productsEn) {
    const f = `content/en/products/${slug}.mdx`;
    const p = products.find((x) => x.slug === slug);
    if (!p) {
      problems.push(`${f} → không có sản phẩm gốc content/products/${slug}.mdx`);
      continue;
    }
    if (en.data.mediaAlt && en.data.mediaAlt.length > p.media.length)
      problems.push(`${f} → mediaAlt: nhiều hơn số ảnh của bản gốc (${p.media.length})`);
    for (const o of en.data.options ?? []) {
      const src = p.options.find((x) => x.id === o.id);
      if (!src) problems.push(`${f} → options: không có tuỳ chọn "${o.id}" trong bản gốc`);
      else if (src.type === "select" && o.choices && o.choices.length !== src.choices.length)
        problems.push(`${f} → options.${o.id}.choices: phải có đúng ${src.choices.length} lựa chọn như bản gốc`);
    }
    if (en.data.journey && en.data.journey.length !== (p.journey?.length ?? 0))
      problems.push(`${f} → journey: phải có đúng ${p.journey?.length ?? 0} bước như bản gốc`);
  }
  for (const slug of storiesEn.keys())
    if (!stories.some((s) => s.slug === slug))
      problems.push(`content/en/stories/${slug}.mdx → không có câu chuyện gốc content/stories/${slug}.mdx`);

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
  const need = (file: string, media: string | undefined) => {
    if (media && !src.hasPublic(media)) problems.push(`${file} → thiếu file media public${media}`);
  };
  for (const p of products) {
    const f = `content/products/${p.slug}.mdx`;
    p.media.forEach((m) => (need(f, m.src), need(f, m.poster)));
    p.journey?.forEach((j) => need(f, j.media));
  }
  for (const s of stories) need(`content/stories/${s.slug}.mdx`, s.cover);
  for (const c of categories) need("content/categories.json", c.cover);
  for (const r of reviews) r.media.forEach((m) => need("content/reviews.json", m.src));
  for (const k of ["logo", "logoOnLight", "favicon", "shareImage"] as const) need("content/settings.json", settings?.[k]);
  need("content/settings.json", settings?.heroVideo);
  need("content/settings.json", settings?.heroPoster);
  for (const l of LOCALES) text[l]?.about.chapters.forEach((c) => need(`content/text/${l}.json`, c.image));

  if (problems.length) throw new ContentError(problems);

  const vi: ContentBundle = {
    lang: "vi",
    settings: settings!,
    text: text.vi!,
    ui: uiVi!,
    categories,
    products,
    stories,
    reviews,
  };
  const en: ContentBundle = {
    lang: "en",
    settings: settings!,
    text: text.en!,
    ui: uiEn!,
    categories: categories.map((c) => localizeCategory(c, catEn.find((x) => x.slug === c.slug))),
    products: products.map((p) => localizeProduct(p, productsEn.get(p.slug))),
    stories: stories.map((s) => localizeStory(s, storiesEn.get(s.slug))),
    reviews,
  };
  return { vi, en };
}
