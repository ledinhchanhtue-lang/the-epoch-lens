import { z } from "zod";

export const CATEGORY_SLUGS = ["miniature-fidget", "military-models", "diorama-art"] as const;
export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Chỉ dùng chữ thường không dấu, số và dấu gạch ngang");
const text = z.string().trim().min(1, "Không được để trống");
const mediaPath = z.string().startsWith("/media/", "Đường dẫn media phải bắt đầu bằng /media/");
const vnd = z.number().int("Giá phải là số nguyên (VND)").nonnegative();
/** gray-matter tự chuyển 2026-12-01 thành Date — đưa về chuỗi YYYY-MM-DD */
const isoDate = z.preprocess(
  (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Dạng YYYY-MM-DD"),
);
const link = z
  .string()
  .refine((v) => v === "#" || /^(https?:|mailto:|tel:)/.test(v), "Link phải là https://, mailto:, tel: hoặc #");

export const mediaSchema = z.object({
  type: z.enum(["image", "video"]),
  src: mediaPath,
  poster: mediaPath.optional(),
  alt: text,
});

const selectOptionSchema = z.object({
  id: slug,
  label: text,
  type: z.literal("select"),
  required: z.boolean(),
  choices: z.array(z.object({ label: text, priceDelta: z.number().int() })).min(1),
});

const textOptionSchema = z.object({
  id: slug,
  label: text,
  type: z.enum(["text", "textarea"]),
  required: z.boolean(),
  maxLength: z.number().int().positive(),
  priceDelta: z.number().int().nonnegative().optional(),
  help: z.string().optional(),
});

export const productOptionSchema = z.union([selectOptionSchema, textOptionSchema]);

export const productSchema = z
  .object({
    name: text,
    category: z.enum(CATEGORY_SLUGS),
    hook: text.max(140),
    tickerQuote: z.string().trim().max(90).optional(),
    price: vnd,
    compareAtPrice: vnd.optional(),
    status: z.enum(["ready", "preorder", "soldout"]),
    preorder: z
      .object({
        etaMonth: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Dạng YYYY-MM"),
        depositPercent: z.number().int().min(1).max(100),
        slotsLeft: z.number().int().nonnegative().optional(),
      })
      .optional(),
    featured: z.boolean().default(false),
    media: z.array(mediaSchema).min(1, "Cần ít nhất 1 ảnh hoặc video"),
    journey: z
      .array(z.object({ step: z.number().int().positive(), title: text, caption: text, media: mediaPath }))
      .optional(),
    historical: z
      .object({
        period: text,
        place: text,
        sources: z.array(z.object({ title: text, url: z.url().optional() })).min(1),
      })
      .optional(),
    specs: z
      .object({
        size: z.string().optional(),
        scale: z.string().optional(),
        material: z.string().optional(),
        leadTime: z.string().optional(),
        care: z.string().optional(),
      })
      .default({}),
    options: z.array(productOptionSchema).default([]),
    tags: z.array(text).default([]),
    relatedStories: z.array(slug).default([]),
    sample: z.boolean().default(false),
  })
  .strict()
  .superRefine((p, ctx) => {
    if (p.status === "preorder" && !p.preorder) {
      ctx.addIssue({
        code: "custom",
        path: ["preorder"],
        message: "Sản phẩm đặt trước phải có preorder.etaMonth và preorder.depositPercent",
      });
    }
    if (p.status !== "preorder" && p.preorder) {
      ctx.addIssue({ code: "custom", path: ["preorder"], message: "Chỉ khai báo preorder khi status là preorder" });
    }
    if (p.compareAtPrice !== undefined && p.compareAtPrice <= p.price) {
      ctx.addIssue({ code: "custom", path: ["compareAtPrice"], message: "Giá gốc phải lớn hơn price" });
    }
    const ids = p.options.map((o) => o.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: "custom", path: ["options"], message: "id của các tuỳ chọn bị trùng" });
    }
  });

export const storySchema = z
  .object({
    title: text,
    excerpt: text.max(240),
    cover: mediaPath,
    coverAlt: text,
    topic: z.enum(["lich-su", "hau-truong", "cam-hung"]),
    publishedAt: isoDate,
    storyOfMonth: z.boolean().default(false),
    products: z.array(slug).default([]),
    sample: z.boolean().default(false),
  })
  .strict();

export const reviewSchema = z
  .object({
    productSlug: slug,
    name: text,
    rating: z.number().int().min(1).max(5),
    text: text,
    media: z.array(z.object({ type: z.enum(["image", "video"]), src: mediaPath, alt: text })).default([]),
    date: isoDate,
    verified: z.boolean().default(false),
    sample: z.boolean().default(false),
  })
  .strict();

export const categorySchema = z
  .object({
    slug: z.enum(CATEGORY_SLUGS),
    name: text,
    subtitle: text,
    intro: text,
    cover: mediaPath,
    coverAlt: text,
    order: z.number().int(),
  })
  .strict();

export const siteSchema = z
  .object({
    brandName: text,
    concept: text,
    heroHeadline: text,
    heroVideo: mediaPath.optional(),
    heroPoster: mediaPath.optional(),
    tickerFallback: z.array(text).min(1),
    shippingFee: vnd,
    freeShippingFrom: vnd.optional(),
    contact: z.object({
      email: text,
      hotline: text,
      zalo: link,
      messenger: link,
      responseHours: text,
    }),
    social: z.object({ facebook: link, tiktok: link, instagram: link }),
  })
  .strict();

export type Media = z.output<typeof mediaSchema>;
export type ProductOption = z.output<typeof productOptionSchema>;
export type Product = z.output<typeof productSchema> & { slug: string; body: string };
export type Story = z.output<typeof storySchema> & { slug: string; body: string; readingMinutes: number };
export type Review = z.output<typeof reviewSchema>;
export type Category = z.output<typeof categorySchema>;
export type Site = z.output<typeof siteSchema>;
export type ProductStatus = Product["status"];
/** Sản phẩm không kèm nội dung dài — gửi xuống trình duyệt cho thẻ sản phẩm, lọc, giỏ hàng */
export type CardProduct = Omit<Product, "body">;
