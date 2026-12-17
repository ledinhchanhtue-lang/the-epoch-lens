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

/** Trả về lỗi theo id tuỳ chọn; rỗng = hợp lệ */
export function validateSelections(p: Pick<Product, "options">, sel: Selections) {
  const errors: Record<string, string> = {};
  for (const o of p.options) {
    const v = sel[o.id]?.trim() ?? "";
    if (o.required && !v) errors[o.id] = `Chọn hoặc điền "${o.label}"`;
    else if (v && o.type === "select" && !o.choices.some((c) => c.label === v))
      errors[o.id] = `Lựa chọn "${v}" không còn hợp lệ`;
    else if (v && o.type !== "select" && v.length > o.maxLength)
      errors[o.id] = `Tối đa ${o.maxLength} ký tự`;
  }
  for (const k of Object.keys(sel)) if (!p.options.some((o) => o.id === k)) errors[k] = "Tuỳ chọn không tồn tại";
  return errors;
}

/** Mô tả lựa chọn để hiển thị trong giỏ / gửi đơn */
export function describeSelections(p: Pick<Product, "options">, sel: Selections) {
  return p.options
    .filter((o) => sel[o.id]?.trim())
    .map((o) => ({ label: o.label, value: sel[o.id].trim() }));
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
