import { z } from "zod";
import { getProduct, getSettings, getUi, type Product, type UiDict } from "@/lib/content";
import { cleanPhone, PHONE_RE, PROVINCES } from "@/lib/format";
import { hasLocale } from "@/lib/i18n/config";
import { fill } from "@/lib/i18n/ui";
import { describeSelections, quote, validateSelections, type Selections } from "@/lib/pricing";
import { clientIp, forwardToWebhook, rateLimited, zodFieldErrors } from "@/lib/server/api";

const orderSchema = (t: UiDict) => z.object({
  idempotencyKey: z.string().min(8).max(64),
  customer: z.object({
    name: z.string().trim().min(2, t.validation.name).max(80),
    phone: z
      .string()
      .transform(cleanPhone)
      .refine((v) => PHONE_RE.test(v), t.validation.phone),
    email: z.union([z.literal(""), z.email(t.validation.email)]).optional(),
    province: z.enum(PROVINCES, t.validation.province),
    ward: z.string().trim().min(2, t.validation.ward).max(80),
    address: z.string().trim().min(5, t.validation.address).max(200),
    note: z.string().trim().max(500).optional(),
  }),
  items: z
    .array(
      z.object({
        slug: z.string().max(80),
        qty: z.number().int().min(1).max(20),
        options: z.record(z.string(), z.string().max(500)),
      }),
    )
    .min(1, t.api.emptyCart)
    .max(30),
  paymentMethod: z.enum(["cod", "bank_transfer"]),
  website: z.string().max(0).optional(), // bẫy bot
});

// Chống gửi trùng: cùng idempotencyKey trong 30 phút → trả lại đúng kết quả cũ
const recent = new Map<string, { at: number; body: unknown }>();

function orderCode() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");
  return `TEL-${ymd}-${rand}`;
}

export async function POST(req: Request) {
  const raw = await req.json().catch(() => null);
  // Ngôn ngữ chỉ để chọn câu báo lỗi; đơn hàng luôn tính giá & ghi nhận theo dữ liệu gốc tiếng Việt
  const lang = hasLocale(raw?.lang) ? raw.lang : "vi";
  const t = getUi(lang);
  if (rateLimited(`order:${clientIp(req)}`, 8)) {
    return Response.json({ error: t.api.tooFast }, { status: 429 });
  }
  const parsed = orderSchema(t).safeParse(raw);
  if (!parsed.success) {
    return Response.json(
      { error: t.api.checkFields, fieldErrors: zodFieldErrors(parsed.error) },
      { status: 400 },
    );
  }
  const input = parsed.data;
  const now = Date.now();
  for (const [k, v] of recent) if (now - v.at > 30 * 60_000) recent.delete(k);
  const seen = recent.get(input.idempotencyKey);
  if (seen) return Response.json(seen.body);

  // Tính lại giá phía server từ dữ liệu sản phẩm — không tin giá trình duyệt gửi lên
  const items: { key: string; product: Product; qty: number; options: Selections }[] = [];
  for (const [i, it] of input.items.entries()) {
    const product = getProduct("vi", it.slug);
    const shown = getProduct(lang, it.slug)?.name ?? product?.name;
    if (!product) return Response.json({ error: fill(t.api.itemGone, { n: i + 1 }) }, { status: 400 });
    if (product.status === "soldout")
      return Response.json({ error: fill(t.api.soldOut, { name: shown ?? product.name }) }, { status: 409 });
    const errs = Object.values(validateSelections(product, it.options, t.options)).filter(Boolean);
    if (errs.length) return Response.json({ error: `"${shown}": ${errs[0]}` }, { status: 400 });
    items.push({ key: String(i), product, qty: it.qty, options: it.options });
  }
  const site = getSettings();
  const q = quote(items, { fee: site.shippingFee, freeFrom: site.freeShippingFrom });
  if (q.hasPreorder && input.paymentMethod === "cod") {
    return Response.json({ error: t.api.preorderNeedsTransfer }, { status: 400 });
  }

  const code = orderCode();
  const payNow = input.paymentMethod === "bank_transfer" ? q.payNowByTransfer : 0;
  const payload = {
    orderCode: code,
    createdAt: new Date().toISOString(),
    customer: input.customer,
    items: q.lines.map((l, i) => ({
      slug: l.slug,
      name: l.name,
      qty: l.qty,
      unitPrice: l.unitPrice,
      options: Object.fromEntries(describeSelections(items[i].product, l.options).map((d) => [d.label, d.value])),
      lineTotal: l.lineTotal,
      preorder: l.preorder,
      deposit: l.deposit,
    })),
    subtotal: q.subtotal,
    shippingFee: q.shippingFee,
    total: q.total,
    depositDue: payNow,
    paymentMethod: input.paymentMethod,
    language: lang,
  };

  const fwd = await forwardToWebhook(process.env.ORDER_WEBHOOK_URL, { kind: "order", ...payload });
  if (!fwd.ok) {
    return Response.json(
      { error: t.api.orderFailed },
      { status: 502 },
    );
  }

  const { BANK_ID, BANK_ACCOUNT_NO, BANK_ACCOUNT_NAME } = process.env;
  const body = {
    orderCode: code,
    total: q.total,
    payNow,
    paymentMethod: input.paymentMethod,
    transfer:
      input.paymentMethod === "bank_transfer" && BANK_ID && BANK_ACCOUNT_NO && BANK_ACCOUNT_NAME
        ? { bankId: BANK_ID, accountNo: BANK_ACCOUNT_NO, accountName: BANK_ACCOUNT_NAME, amount: payNow, content: code }
        : undefined,
    demo: fwd.demo,
  };
  recent.set(input.idempotencyKey, { at: now, body });
  return Response.json(body);
}
