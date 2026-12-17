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
  choices: z
    .array(
      z.object({
        /** Nhãn gốc tiếng Việt — cũng là giá trị lưu trong giỏ hàng & đơn hàng */
        label: text,
        priceDelta: z.number().int(),
        /** Do hệ thống điền khi hiển thị bản dịch (không khai báo trong file) */
        display: z.string().optional(),
      }),
    )
    .min(1),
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

/** Cài đặt shop — không phụ thuộc ngôn ngữ. File: content/settings.json */
export const settingsSchema = z
  .object({
    brandName: text,
    concept: text,
    /** Ảnh logo thay cho biểu tượng ngôi sao vẽ sẵn (PNG/WebP nền trong suốt) */
    logo: mediaPath.optional(),
    /** Logo riêng cho giao diện Ngày, nếu logo chính không hợp nền sáng */
    logoOnLight: mediaPath.optional(),
    /** Hiện tên thương hiệu + concept bên cạnh logo (tắt nếu ảnh logo đã có chữ) */
    logoShowName: z.boolean().default(true),
    /** Biểu tượng trên tab trình duyệt (ảnh vuông, PNG 512×512) */
    favicon: mediaPath.optional(),
    /** Ảnh hiện khi chia sẻ link lên Facebook/Zalo (1200×630) */
    shareImage: mediaPath.optional(),
    heroVideo: mediaPath.optional(),
    heroPoster: mediaPath.optional(),
    shippingFee: vnd,
    freeShippingFrom: vnd.optional(),
    contact: z.object({
      email: text,
      hotline: text,
      zalo: link,
      messenger: link,
    }),
    social: z.object({ facebook: link, tiktok: link, instagram: link }),
  })
  .strict();

export const POLICY_SLUGS = ["van-chuyen", "doi-tra", "dat-truoc", "bao-mat"] as const;
export type PolicySlug = (typeof POLICY_SLUGS)[number];

const pageHead = z.object({ eyebrow: text, title: text, intro: z.string().trim().optional() }).strict();
/** draft: true → trang hiện ghi chú "Nội dung tạm" */
const policy = z.object({ title: text, menuLabel: text, body: text, draft: z.boolean().default(false) }).strict();

/**
 * Toàn bộ câu chữ hiển thị trên các trang — mỗi ngôn ngữ một file cùng cấu trúc:
 * content/text/vi.json và content/text/en.json.
 * Trong chính sách có thể dùng {phi_ship}, {mien_phi_tu}, {hotline}, {email} — tự thay bằng giá trị trong cài đặt.
 */
export const siteTextSchema = z
  .object({
    seoDescription: text,
    home: z
      .object({
        heroHeadline: text,
        heroCta: text,
        pianoCaption: text,
        pianoLink: text,
        categoryHover: text,
        storyEyebrow: text,
        storyCta: text,
        featuredEyebrow: text,
        featuredTitle: text,
        featuredAll: text,
        reviewsEyebrow: text,
        reviewsTitle: text,
        quote: text,
        quoteLink: text,
      })
      .strict(),
    ticker: z.array(text).min(1),
    menuTagline: text,
    responseHours: text,
    contactFab: z.object({ title: text, body: text }).strict(),
    footer: z
      .object({
        thesis: text,
        thesisAccent: text,
        blurb: text,
        newsletterTitle: text,
        newsletterBlurb: text,
      })
      .strict(),
    shop: pageHead,
    stories: pageHead,
    contact: pageHead,
    cart: pageHead,
    checkout: pageHead,
    search: pageHead,
    orderSuccess: z.object({ eyebrow: text, title: text }).strict(),
    about: z
      .object({
        eyebrow: text,
        title: text,
        quote: text,
        intro: text,
        chapters: z
          .array(z.object({ eyebrow: text, title: text, body: text, image: mediaPath, imageAlt: text }).strict())
          .min(1),
        ctaTitle: text,
        ctaBody: text,
        ctaShop: text,
        ctaCustom: text,
      })
      .strict(),
    policies: z
      .object({ "van-chuyen": policy, "doi-tra": policy, "dat-truoc": policy, "bao-mat": policy })
      .strict(),
  })
  .strict();

// ───────────── Bản dịch tiếng Anh (content/en/…) — chỉ chứa phần chữ, còn giá, ảnh, trạng thái lấy từ bản gốc ─────────────

export const productEnSchema = z
  .object({
    name: text,
    hook: text.max(140),
    tickerQuote: z.string().trim().max(90).optional(),
    /** Mô tả ảnh, đúng thứ tự media của bản gốc */
    mediaAlt: z.array(text).optional(),
    specs: z
      .object({
        size: z.string().optional(),
        scale: z.string().optional(),
        material: z.string().optional(),
        leadTime: z.string().optional(),
        care: z.string().optional(),
      })
      .strict()
      .optional(),
    /** Theo id tuỳ chọn của bản gốc; choices đúng thứ tự lựa chọn gốc */
    options: z
      .array(
        z
          .object({ id: slug, label: text, help: z.string().optional(), choices: z.array(text).optional() })
          .strict(),
      )
      .optional(),
    journey: z.array(z.object({ title: text, caption: text }).strict()).optional(),
    historical: z.object({ period: text, place: text }).strict().optional(),
    tags: z.array(text).optional(),
  })
  .strict();

export const storyEnSchema = z.object({ title: text, excerpt: text.max(240), coverAlt: text }).strict();

export const categoryEnSchema = z.object({ slug: z.enum(CATEGORY_SLUGS), subtitle: text, intro: text, coverAlt: text }).strict();

export type Media = z.output<typeof mediaSchema>;
export type ProductOption = z.output<typeof productOptionSchema>;
export type Product = z.output<typeof productSchema> & { slug: string; body: string };
export type Story = z.output<typeof storySchema> & { slug: string; body: string; readingMinutes: number };
export type Review = z.output<typeof reviewSchema>;
export type Category = z.output<typeof categorySchema>;
export type Settings = z.output<typeof settingsSchema>;
export type SiteText = z.output<typeof siteTextSchema>;
export type ProductEn = z.output<typeof productEnSchema>;
export type StoryEn = z.output<typeof storyEnSchema>;
export type CategoryEn = z.output<typeof categoryEnSchema>;
export type ProductStatus = Product["status"];
/** Sản phẩm không kèm nội dung dài — gửi xuống trình duyệt cho thẻ sản phẩm, lọc, giỏ hàng */
export type CardProduct = Omit<Product, "body">;
