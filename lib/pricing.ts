/**
 * Tính giá dùng chung cho trình duyệt (hiển thị) và server (API đặt hàng tính lại).
 * Không import gì phụ thuộc Node để client dùng được.
 */
import type { Product } from "./content/schema";

export type Selections = Record<string, string>;
export type PricedProduct = Pick<Product, "slug" | "name" | "price" | "status" | "preorder" | "options">;

const round1000 = (n: number) => Math.round(n / 1000) * 1000;

export function defaultSelections(p: Pick<Product, "options">): Selections {
  const sel: Selections = {};
  for (const o of p.options) if (o.type === "select" && o.required) sel[o.id] = o.choices[0].label;
  return sel;
}

export function unitPrice(p: Pick<Product, "price" | "options">, sel: Selections) {
  let total = p.price;
  for (const o of p.options) {
    const v = sel[o.id]?.trim();
    if (!v) continue;
    if (o.type === "select") total += o.choices.find((c) => c.label === v)?.priceDelta ?? 0;
    else total += o.priceDelta ?? 0;
  }
  return total;
}

/** Câu báo lỗi tuỳ chọn — lấy từ content/ui/*.json (options.*) */
export type OptionMessages = { required: string; invalidChoice: string; tooLong: string; unknown: string };
const fillMsg = (t: string, vars: Record<string, string | number>) =>
  t.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));

/** Trả về lỗi theo id tuỳ chọn; rỗng = hợp lệ. Giá trị lựa chọn luôn là nhãn gốc tiếng Việt. */
export function validateSelections(p: Pick<Product, "options">, sel: Selections, msg: OptionMessages) {
  const errors: Record<string, string> = {};
  for (const o of p.options) {
    const v = sel[o.id]?.trim() ?? "";
    if (o.required && !v) errors[o.id] = fillMsg(msg.required, { label: o.label });
    else if (v && o.type === "select" && !o.choices.some((c) => c.label === v))
      errors[o.id] = fillMsg(msg.invalidChoice, { value: v });
    else if (v && o.type !== "select" && v.length > o.maxLength) errors[o.id] = fillMsg(msg.tooLong, { n: o.maxLength });
  }
  for (const k of Object.keys(sel)) if (!p.options.some((o) => o.id === k)) errors[k] = msg.unknown;
  return errors;
}

/** Mô tả lựa chọn để hiển thị trong giỏ / gửi đơn — dùng chữ đã dịch nếu có */
export function describeSelections(p: Pick<Product, "options">, sel: Selections) {
  return p.options
    .filter((o) => sel[o.id]?.trim())
    .map((o) => {
      const v = sel[o.id].trim();
      const shown = o.type === "select" ? (o.choices.find((c) => c.label === v)?.display ?? v) : v;
      return { label: o.label, value: shown };
    });
}

export type QuoteLine = {
  key: string;
  slug: string;
  name: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
  options: Selections;
  preorder: boolean;
  deposit: number;
};

export type Quote = {
  lines: QuoteLine[];
  subtotal: number;
  shippingFee: number;
  total: number;
  hasPreorder: boolean;
  /** Số tiền cần chuyển khoản trước nếu chọn chuyển khoản: hàng sẵn trả đủ, hàng đặt trước trả cọc, cộng phí ship */
  payNowByTransfer: number;
};

export function quote(
  items: { key: string; product: PricedProduct; qty: number; options: Selections }[],
  shipping: { fee: number; freeFrom?: number },
): Quote {
  const lines: QuoteLine[] = items.map(({ key, product, qty, options }) => {
    const u = unitPrice(product, options);
    const lineTotal = u * qty;
    const isPre = product.status === "preorder";
    return {
      key,
      slug: product.slug,
      name: product.name,
      qty,
      unitPrice: u,
      lineTotal,
      options,
      preorder: isPre,
      deposit: isPre ? round1000((lineTotal * (product.preorder?.depositPercent ?? 100)) / 100) : 0,
    };
  });
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const shippingFee =
    lines.length === 0 || (shipping.freeFrom !== undefined && subtotal >= shipping.freeFrom) ? 0 : shipping.fee;
  const payNowByTransfer =
    lines.reduce((s, l) => s + (l.preorder ? l.deposit : l.lineTotal), 0) + shippingFee;
  return {
    lines,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    hasPreorder: lines.some((l) => l.preorder),
    payNowByTransfer,
  };
}
