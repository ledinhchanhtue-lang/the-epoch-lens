"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { postJson } from "@/components/forms/postJson";
import { buttonClass, ButtonLink } from "@/components/ui/Button";
import { cart } from "@/lib/cart";
import type { CardProduct } from "@/lib/content/schema";
import { cleanPhone, formatVnd, PHONE_RE, PROVINCES } from "@/lib/format";
import { describeSelections } from "@/lib/pricing";
import { Summary, useCartQuote, type Shipping } from "./CartView";

export type OrderResult = {
  orderCode: string;
  total: number;
  payNow: number;
  paymentMethod: "cod" | "bank_transfer";
  transfer?: { bankId: string; accountNo: string; accountName: string; amount: number; content: string };
  demo: boolean;
};

const inputCls =
  "min-h-11 w-full border border-muted/60 bg-canvas/60 px-3 text-sm text-ivory placeholder:text-muted/60 focus:border-gold focus:outline-none aria-invalid:border-danger";

function Field({ id, label, error, children, hint }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="placard mb-2 block text-muted">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function CheckoutForm({ products, shipping }: { products: CardProduct[]; shipping: Shipping }) {
  const router = useRouter();
  const { valid, q } = useCartQuote(products, shipping);
  const [method, setMethod] = useState<"cod" | "bank_transfer">("cod");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const idemKey = useRef<string | null>(null);

  const payment = q.hasPreorder ? "bank_transfer" : method;

  if (valid.length === 0)
    return (
      <div className="py-16 text-center">
        <p className="text-ivory/80">Giỏ hàng đang trống nên chưa thể đặt hàng.</p>
        <ButtonLink href="/cua-hang" className="mt-6">
          Khám phá cửa hàng
        </ButtonLink>
      </div>
    );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const d = new FormData(e.currentTarget);
    const get = (k: string) => String(d.get(k) ?? "").trim();
    const customer = {
      name: get("name"),
      phone: cleanPhone(get("phone")),
      email: get("email"),
      province: get("province"),
      ward: get("ward"),
      address: get("address"),
      note: get("note"),
    };
    // Kiểm tra nhanh phía trình duyệt; server kiểm tra lại toàn bộ
    const errs: Record<string, string> = {};
    if (customer.name.length < 2) errs["customer.name"] = "Nhập họ tên người nhận";
    if (!PHONE_RE.test(customer.phone)) errs["customer.phone"] = "Số điện thoại chưa đúng (vd: 0912 345 678)";
    if (customer.email && !/^\S+@\S+\.\S+$/.test(customer.email)) errs["customer.email"] = "Email chưa đúng định dạng";
    if (!customer.province) errs["customer.province"] = "Chọn tỉnh/thành";
    if (customer.ward.length < 2) errs["customer.ward"] = "Nhập phường/xã";
    if (customer.address.length < 5) errs["customer.address"] = "Nhập số nhà, tên đường";
    setErrors(errs);
    if (Object.keys(errs).length) {
      setFormError("Kiểm tra lại các ô được đánh dấu đỏ.");
      return;
    }

    setSending(true);
    setFormError("");
    idemKey.current ??= crypto.randomUUID();
    const res = await postJson<OrderResult>("/api/orders", {
      idempotencyKey: idemKey.current,
      customer,
      items: valid.map((l) => ({ slug: l.slug, qty: l.qty, options: l.options })),
      paymentMethod: payment,
      website: get("website"),
    });
    setSending(false);
    if (!res.ok) {
      setErrors(res.fieldErrors ?? {});
      setFormError(res.error);
      return;
    }
    sessionStorage.setItem("tel-last-order", JSON.stringify(res.data));
    cart.clear();
    router.push("/thanh-toan/thanh-cong");
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-12 lg:grid-cols-[1fr_24rem]">
      <div className="space-y-10">
        <fieldset className="space-y-5">
          <legend className="display mb-5 text-2xl text-ivory">Người nhận</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="name" label="Họ tên *" error={errors["customer.name"]}>
              <input id="name" name="name" autoComplete="name" className={inputCls} aria-invalid={!!errors["customer.name"]} />
            </Field>
            <Field id="phone" label="Số điện thoại *" error={errors["customer.phone"]}>
              <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" className={inputCls} aria-invalid={!!errors["customer.phone"]} />
            </Field>
          </div>
          <Field id="email" label="Email" hint="Không bắt buộc — để nhận xác nhận đơn qua email." error={errors["customer.email"]}>
            <input id="email" name="email" type="email" autoComplete="email" className={inputCls} aria-invalid={!!errors["customer.email"]} />
          </Field>
        </fieldset>

        <fieldset className="space-y-5">
          <legend className="display mb-5 text-2xl text-ivory">Địa chỉ giao hàng</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="province" label="Tỉnh / Thành phố *" error={errors["customer.province"]}>
              <select id="province" name="province" defaultValue="" className={inputCls} aria-invalid={!!errors["customer.province"]}>
                <option value="" disabled>
                  Chọn tỉnh/thành
                </option>
                {PROVINCES.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </Field>
            <Field id="ward" label="Phường / Xã *" error={errors["customer.ward"]}>
              <input id="ward" name="ward" className={inputCls} aria-invalid={!!errors["customer.ward"]} />
            </Field>
          </div>
          <Field id="address" label="Số nhà, tên đường *" error={errors["customer.address"]}>
            <input id="address" name="address" autoComplete="street-address" className={inputCls} aria-invalid={!!errors["customer.address"]} />
          </Field>
          <Field id="note" label="Ghi chú cho shop">
            <textarea id="note" name="note" rows={3} maxLength={500} className={`${inputCls} py-2`} />
          </Field>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        </fieldset>

        <fieldset>
          <legend className="display mb-5 text-2xl text-ivory">Thanh toán</legend>
          <div className="space-y-3">
            {(
              [
                { v: "cod", label: "Thanh toán khi nhận hàng (COD)", note: q.hasPreorder ? "Không áp dụng cho đơn có hàng đặt trước." : "Trả tiền mặt cho người giao hàng." },
                { v: "bank_transfer", label: "Chuyển khoản ngân hàng", note: `Chuyển trước ${formatVnd(q.payNowByTransfer)} — shop gửi mã QR và thông tin tài khoản ngay sau khi đặt.` },
              ] as const
            ).map((o) => {
              const disabled = o.v === "cod" && q.hasPreorder;
              return (
                <label
                  key={o.v}
                  className={`flex gap-3 border p-4 transition-colors has-checked:border-gold has-checked:bg-gold-soft ${disabled ? "cursor-not-allowed border-line opacity-50" : "cursor-pointer border-line hover:border-gold/60"}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={o.v}
                    checked={payment === o.v}
                    disabled={disabled}
                    onChange={() => setMethod(o.v)}
                    className="mt-1 accent-gold"
                  />
                  <span>
                    <span className="block text-sm text-ivory">{o.label}</span>
                    <span className="block text-xs text-muted">{o.note}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>

      <aside className="h-fit border border-line bg-surface/50 p-6 lg:sticky lg:top-28">
        <h2 className="display text-2xl text-ivory">Đơn của bạn</h2>
        <ul className="mt-5 space-y-3 border-b border-line pb-5 text-sm">
          {q.lines.map((l) => {
            const p = valid.find((v) => v.key === l.key)!.product;
            return (
              <li key={l.key} className="flex justify-between gap-4">
                <span>
                  {l.name} × {l.qty}
                  {describeSelections(p, l.options).map((d) => (
                    <span key={d.label} className="block text-xs text-muted">
                      {d.label}: {d.value}
                    </span>
                  ))}
                </span>
                <span className="shrink-0">{formatVnd(l.lineTotal)}</span>
              </li>
            );
          })}
        </ul>
        <div className="mt-5">
          <Summary q={q} shipping={shipping} />
        </div>
        <button type="submit" disabled={sending} className={buttonClass("solid", "mt-6 w-full")}>
          {sending ? "Đang gửi đơn…" : "Đặt hàng"}
        </button>
        <p aria-live="assertive" className="mt-3 text-sm text-danger">
          {formError}
        </p>
        <p className="mt-2 text-xs text-muted">
          Bằng việc đặt hàng, bạn đồng ý với{" "}
          <Link href="/chinh-sach/doi-tra" className="underline underline-offset-2 hover:text-gold">
            chính sách đổi trả
          </Link>{" "}
          và{" "}
          <Link href="/chinh-sach/dat-truoc" className="underline underline-offset-2 hover:text-gold">
            đặt trước
          </Link>
          .
        </p>
      </aside>
    </form>
  );
}
