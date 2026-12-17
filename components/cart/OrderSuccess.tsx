"use client";

import { useSyncExternalStore } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { ButtonLink, Eyebrow } from "@/components/ui/Button";
import type { OrderResult } from "./CheckoutForm";

const noop = () => () => {};

export function OrderSuccess({ zaloHref, eyebrow, title }: { zaloHref: string; eyebrow: string; title: string }) {
  const { t, fill, href, vnd } = useI18n();
  const raw = useSyncExternalStore(noop, () => sessionStorage.getItem("tel-last-order"), () => null);
  const order: OrderResult | null = raw ? JSON.parse(raw) : null;

  if (!order)
    return (
      <div className="py-16">
        <p className="text-ivory/80">{t.success.notFound}</p>
        <ButtonLink href={href("/cua-hang")} className="mt-6">
          {t.success.backToShop}
        </ButtonLink>
      </div>
    );

  const tr = order.transfer;
  // VietQR Quick Link — kiểm tra lại bằng app ngân hàng sau khi điền thông tin tài khoản thật
  const qr = tr
    ? `https://img.vietqr.io/image/${encodeURIComponent(tr.bankId)}-${encodeURIComponent(tr.accountNo)}-compact2.png?amount=${tr.amount}&addInfo=${encodeURIComponent(tr.content)}&accountName=${encodeURIComponent(tr.accountName)}`
    : null;

  return (
    <div className="mx-auto max-w-2xl py-10 text-center">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="display mt-4 text-5xl text-ivory">{title}</h1>
      <p className="mt-5 text-ivory/80">
        {t.success.orderCode} <strong className="font-serif text-2xl text-gold">{order.orderCode}</strong> ·{" "}
        {t.success.total} {vnd(order.total)}
      </p>
      {order.demo && (
        <p className="mt-3 text-xs text-muted">{t.success.demo}</p>
      )}

      {order.paymentMethod === "bank_transfer" ? (
        <div className="mt-10 border border-gold/40 bg-surface/60 p-6 text-left">
          <p className="placard text-gold">{t.success.transferTitle}</p>
          <p className="mt-2 text-ivory/85">
            {fill(t.success.transferBody, { amount: vnd(order.payNow), code: order.orderCode })}
          </p>
          {tr && qr ? (
            <div className="mt-5 grid items-center gap-6 sm:grid-cols-[12rem_1fr]">
              {/* eslint-disable-next-line @next/next/no-img-element -- ảnh QR từ dịch vụ ngoài, không qua tối ưu ảnh */}
              <img src={qr} alt={fill(t.success.qrAlt, { amount: vnd(tr.amount), code: tr.content })} className="w-48 bg-white p-2" />
              <dl className="space-y-1 text-sm">
                <div>
                  <dt className="inline text-muted">{t.success.bank}: </dt>
                  <dd className="inline">{tr.bankId}</dd>
                </div>
                <div>
                  <dt className="inline text-muted">{t.success.accountNo}: </dt>
                  <dd className="inline">{tr.accountNo}</dd>
                </div>
                <div>
                  <dt className="inline text-muted">{t.success.accountName}: </dt>
                  <dd className="inline">{tr.accountName}</dd>
                </div>
              </dl>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted">{t.success.transferLater}</p>
          )}
        </div>
      ) : (
        <p className="mt-8 text-ivory/80">{t.success.codBody}</p>
      )}

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <a href={zaloHref} className="inline-flex min-h-11 items-center border border-gold px-6 text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-gold hover:bg-gold hover:text-canvas">
          {t.success.zaloConfirm}
        </a>
        <ButtonLink href={href("/cau-chuyen")} variant="ghost">
          {t.success.readWhileWaiting}
        </ButtonLink>
      </div>
    </div>
  );
}
