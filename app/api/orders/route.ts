import { z } from "zod";
import { getProduct, getSite } from "@/lib/content";
import { cleanPhone, PHONE_RE, PROVINCES } from "@/lib/format";
import type { Product } from "@/lib/content";
import { describeSelections, quote, validateSelections, type Selections } from "@/lib/pricing";
import { clientIp, forwardToWebhook, rateLimited, zodFieldErrors } from "@/lib/server/api";

const schema = z.object({
  idempotencyKey: z.string().min(8).max(64),
  customer: z.object({
    name: z.string().trim().min(2, "Nhập họ tên người nhận").max(80),
    phone: z
      .string()
      .transform(cleanPhone)
      .refine((v) => PHONE_RE.test(v), "Số điện thoại chưa đúng"),
    email: z.union([z.literal(""), z.email("Email chưa đúng định dạng")]).optional(),
    province: z.enum(PROVINCES, "Chọn tỉnh/thành trong danh sách"),
    ward: z.string().trim().min(2, "Nhập phường/xã").max(80),
    address: z.string().trim().min(5, "Nhập số nhà, tên đường").max(200),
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
    .min(1, "Giỏ hàng trống")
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
  if (rateLimited(`order:${clientIp(req)}`, 8)) {
    return Response.json({ error: "Bạn gửi hơi nhanh. Đợi một phút rồi thử lại." }, { status: 429 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json(
      { error: "Kiểm tra lại các ô được đánh dấu.", fieldErrors: zodFieldErrors(parsed.error) },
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
    const product = getProduct(it.slug);
    if (!product) return Response.json({ error: `Sản phẩm thứ ${i + 1} không còn bán.` }, { status: 400 });
    if (product.status === "soldout")
      return Response.json({ error: `"${product.name}" vừa hết hàng. Bỏ khỏi giỏ rồi đặt lại.` }, { status: 409 });
    const errs = Object.values(validateSelections(product, it.options)).filter(Boolean);
    if (errs.length) return Response.json({ error: `"${product.name}": ${errs[0]}` }, { status: 400 });
    items.push({ key: String(i), product, qty: it.qty, options: it.options });
  }
  const site = getSite();
  const q = quote(items, { fee: site.shippingFee, freeFrom: site.freeShippingFrom });
  if (q.hasPreorder && input.paymentMethod === "cod") {
    return Response.json({ error: "Đơn có hàng đặt trước cần thanh toán bằng chuyển khoản." }, { status: 400 });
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
  };

  const fwd = await forwardToWebhook(process.env.ORDER_WEBHOOK_URL, { kind: "order", ...payload });
  if (!fwd.ok) {
    return Response.json(
      { error: "Chưa gửi được đơn tới shop. Giỏ hàng vẫn còn nguyên — thử lại sau ít phút hoặc nhắn Zalo." },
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
