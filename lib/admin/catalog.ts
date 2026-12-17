/**
 * Danh mục các file nội dung mà /admin sửa được, kèm tên tiếng Việt, nhóm, và quy tắc (zod schema).
 * Form trong /admin được sinh tự động từ chính các schema mà web dùng để kiểm tra nội dung.
 */
import matter from "gray-matter";
import { z } from "zod";
import { ContentError, loadContent, memorySource } from "../content/load";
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
} from "../content/schema";
import type { Change, Snapshot } from "./repo";

export type FileKind = "json" | "mdx";
export type Group = "settings" | "text" | "ui" | "categories" | "products" | "stories" | "reviews";

export type FileDef = {
  path: string;
  kind: FileKind;
  group: Group;
  lang: "vi" | "en";
  /** Tên hiển thị */
  title: string;
  /** null → nhãn giao diện: sửa tự do mọi khoá có sẵn (không thêm/bớt khoá) */
  schema: z.ZodType | null;
  /** File cùng nội dung ở ngôn ngữ kia */
  counterpart?: string;
  /** Sản phẩm/câu chuyện: xoá được, có phần thân bài */
  entry?: { type: "product" | "story"; slug: string };
};

export const GROUP_LABEL: Record<Group, string> = {
  settings: "Cài đặt shop",
  text: "Câu chữ các trang",
  ui: "Nhãn nút & thông báo",
  categories: "Dòng sản phẩm",
  products: "Sản phẩm",
  stories: "Câu chuyện",
  reviews: "Đánh giá của khách",
};

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LANG_NAME = { vi: "Tiếng Việt", en: "English" } as const;

export function describeFile(p: string): FileDef | null {
  if (p === "content/settings.json")
    return { path: p, kind: "json", group: "settings", lang: "vi", title: "Cài đặt shop", schema: settingsSchema };
  if (p === "content/reviews.json")
    return { path: p, kind: "json", group: "reviews", lang: "vi", title: "Đánh giá của khách", schema: reviewSchema.array() };
  let m = /^content\/(text|ui)\/(vi|en)\.json$/.exec(p);
  if (m) {
    const lang = m[2] as "vi" | "en";
    const other = lang === "vi" ? "en" : "vi";
    return {
      path: p,
      kind: "json",
      group: m[1] as "text" | "ui",
      lang,
      title: `${m[1] === "text" ? "Câu chữ các trang" : "Nhãn nút & thông báo"} — ${LANG_NAME[lang]}`,
      schema: m[1] === "text" ? siteTextSchema : null,
      counterpart: `content/${m[1]}/${other}.json`,
    };
  }
  if (p === "content/categories.json")
    return { path: p, kind: "json", group: "categories", lang: "vi", title: "Dòng sản phẩm — Tiếng Việt", schema: categorySchema.array(), counterpart: "content/en/categories.json" };
  if (p === "content/en/categories.json")
    return { path: p, kind: "json", group: "categories", lang: "en", title: "Dòng sản phẩm — English", schema: categoryEnSchema.array(), counterpart: "content/categories.json" };
  m = /^content\/(en\/)?(products|stories)\/([^/]+)\.mdx$/.exec(p);
  if (m && SLUG.test(m[3])) {
    const en = Boolean(m[1]);
    const type = m[2] === "products" ? "product" : "story";
    const slug = m[3];
    return {
      path: p,
      kind: "mdx",
      group: m[2] as "products" | "stories",
      lang: en ? "en" : "vi",
      title: slug,
      schema: type === "product" ? (en ? productEnSchema : productSchema) : en ? storyEnSchema : storySchema,
      counterpart: en ? `content/${m[2]}/${slug}.mdx` : `content/en/${m[2]}/${slug}.mdx`,
      entry: { type, slug },
    };
  }
  return null;
}

/** gray-matter đổi 2026-12-01 thành Date; đưa về chuỗi và bỏ giá trị undefined */
export function normalize<T>(v: T): T {
  return JSON.parse(JSON.stringify(v, (_k, x) => (x instanceof Date ? x.toISOString().slice(0, 10) : x)));
}

export function parseFile(def: FileDef, raw: string): { data: unknown; body: string } {
  if (def.kind === "json") return { data: JSON.parse(raw), body: "" };
  const { data, content } = matter(raw, {});
  return { data: normalize(data), body: content.trim() };
}

export function serializeFile(def: FileDef, data: unknown, body: string): string {
  const clean = normalize(data);
  if (def.kind === "json") return `${JSON.stringify(clean, null, 2)}\n`;
  return matter.stringify(`\n${body.trim()}\n`, clean as Record<string, unknown>, { lineWidth: -1 } as never);
}

/** JSON Schema (gửi xuống trình duyệt để vẽ form) */
export function formSchema(def: FileDef): unknown {
  if (!def.schema) return null;
  // chuyển về object thuần để truyền được xuống Client Component
  return JSON.parse(JSON.stringify(z.toJSONSchema(def.schema, { io: "input", unrepresentable: "any" })));
}

/** Tên hiển thị của sản phẩm / câu chuyện lấy từ phần đầu file */
export function entryName(raw: string | undefined, fallback: string) {
  if (!raw) return fallback;
  try {
    const d = matter(raw, {}).data as { name?: string; title?: string };
    return d.name || d.title || fallback;
  } catch {
    return fallback;
  }
}

/** Danh sách cho thanh bên */
export function listEntries(snap: Snapshot) {
  const pick = (dir: string) =>
    [...snap.files.keys()]
      .filter((f) => f.startsWith(`content/${dir}/`) && f.endsWith(".mdx") && !f.slice(`content/${dir}/`.length).includes("/"))
      .sort()
      .map((f) => ({ path: f, name: entryName(snap.files.get(f), f.split("/").pop()!.replace(/\.mdx$/, "")) }));
  return { products: pick("products"), stories: pick("stories") };
}

/**
 * Kiểm tra toàn bộ nội dung SAU khi áp thay đổi — đúng quy tắc mà bản build dùng.
 * Trả về danh sách lỗi (rỗng = lưu được).
 */
export function validateChanges(snap: Snapshot, changes: Change[]): string[] {
  const files = new Map(snap.files);
  const media = new Set(snap.media);
  for (const c of changes) {
    if ("delete" in c) files.delete(c.path);
    else if ("bytes" in c) media.add(c.path.replace(/^public/, ""));
    else files.set(c.path, c.text);
  }
  try {
    loadContent(memorySource(files, media));
    return [];
  } catch (e) {
    if (e instanceof ContentError) return e.problems;
    return [(e as Error).message];
  }
}
