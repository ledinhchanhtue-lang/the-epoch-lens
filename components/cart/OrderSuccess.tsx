"use client";

import { useSyncExternalStore } from "react";
import { ButtonLink, Eyebrow } from "@/components/ui/Button";
import { formatVnd } from "@/lib/format";
import type { OrderResult } from "./CheckoutForm";

const noop = () => () => {};

export function OrderSuccess({ zaloHref }: { zaloHref: string }) {
  const raw = useSyncExternalStore(noop, () => sessionStorage.getItem("tel-last-order"), () => null);
  const order: OrderResult | null = raw ? JSON.parse(raw) : null;

  if (!order)
    return (
      <div className="py-16">
        <p className="text-ivory/80">Không tìm thấy đơn vừa đặt trong phiên này.</p>
        <ButtonLink href="/cua-hang" className="mt-6">
          Về cửa hàng
        </ButtonLink>
      </div>
    );

  const t = order.transfer;
  // VietQR Quick Link — kiểm tra lại bằng app ngân hàng sau khi điền thông tin tài khoản thật
  const qr = t
    ? `https://img.vietqr.io/image/${encodeURIComponent(t.bankId)}-${encodeURIComponent(t.accountNo)}-compact2.png?amount=${t.amount}&addInfo=${encodeURIComponent(t.content)}&accountName=${encodeURIComponent(t.accountName)}`
    : null;

  return (
    <div className="mx-auto max-w-2xl py-10 text-center">
      <Eyebrow>Đã nhận đơn</Eyebrow>
      <h1 className="display mt-4 text-5xl text-ivory">Câu chuyện của bạn đang được gói lại</h1>
      <p className="mt-5 text-ivory/80">
        Mã đơn <strong className="font-serif text-2xl text-gold">{order.orderCode}</strong> · Tổng{" "}
        {formatVnd(order.total)}
      </p>
      {order.demo && (
        <p className="mt-3 text-xs text-muted">Bản demo: đơn chưa được gửi về Google Sheet vì chưa cấu hình webhook.</p>
      )}

      {order.paymentMethod === "bank_transfer" ? (
        <div className="mt-10 border border-gold/40 bg-surface/60 p-6 text-left">
          <p className="placard text-gold">Chuyển khoản</p>
          <p className="mt-2 text-ivory/85">
            Vui lòng chuyển <strong className="text-gold">{formatVnd(order.payNow)}</strong> với nội dung{" "}
            <strong className="text-gold">{order.orderCode}</strong>.
          </p>
          {t && qr ? (
            <div className="mt-5 grid items-center gap-6 sm:grid-cols-[12rem_1fr]">
              {/* eslint-disable-next-line @next/next/no-img-element -- ảnh QR từ dịch vụ ngoài, không qua tối ưu ảnh */}
              <img src={qr} alt={`Mã VietQR chuyển ${formatVnd(t.amount)} cho đơn ${t.content}`} className="w-48 bg-white p-2" />
              <dl className="space-y-1 text-sm">
                <div>
                  <dt className="inline text-muted">Ngân hàng: </dt>
                  <dd className="inline">{t.bankId}</dd>
                </div>
                <div>
                  <dt className="inline text-muted">Số tài khoản: </dt>
                  <dd className="inline">{t.accountNo}</dd>
                </div>
                <div>
                  <dt className="inline text-muted">Chủ tài khoản: </dt>
                  <dd className="inline">{t.accountName}</dd>
                </div>
              </dl>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted">Shop sẽ gửi thông tin tài khoản qua Zalo/SĐT trong vài phút.</p>
          )}
        </div>
      ) : (
        <p className="mt-8 text-ivory/80">Shop sẽ gọi xác nhận trước khi giao. Bạn thanh toán khi nhận hàng.</p>
      )}

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <a href={zaloHref} className="inline-flex min-h-11 items-center border border-gold px-6 text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-gold hover:bg-gold hover:text-canvas">
          Xác nhận nhanh qua Zalo
        </a>
        <ButtonLink href="/cau-chuyen" variant="ghost">
          Đọc câu chuyện trong lúc chờ
        </ButtonLink>
      </div>
    </div>
  );
}
