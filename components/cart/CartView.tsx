"use client";

import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { cart, useCart } from "@/lib/cart";
import type { CardProduct } from "@/lib/content/schema";
import { formatVnd } from "@/lib/format";
import { describeSelections, quote } from "@/lib/pricing";

export type Shipping = { fee: number; freeFrom?: number };

/** Ghép dòng giỏ (localStorage) với dữ liệu sản phẩm hiện tại; bỏ dòng có sản phẩm đã gỡ / hết hàng */
export function useCartQuote(products: CardProduct[], shipping: Shipping) {
  const lines = useCart();
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const valid = lines.flatMap((l) => {
    const product = bySlug.get(l.slug);
    return product && product.status !== "soldout" ? [{ ...l, product }] : [];
  });
  const invalid = lines.filter((l) => !valid.some((v) => v.key === l.key));
  return { lines, valid, invalid, q: quote(valid, shipping) };
}

export function Summary({ q, shipping }: { q: ReturnType<typeof quote>; shipping: Shipping }) {
  return (
    <dl className="space-y-3 text-sm">
      <div className="flex justify-between">
        <dt className="text-muted">Tạm tính</dt>
        <dd>{formatVnd(q.subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-muted">Vận chuyển</dt>
        <dd>{q.shippingFee ? formatVnd(q.shippingFee) : "Miễn phí"}</dd>
      </div>
      {shipping.freeFrom && q.shippingFee > 0 && (
        <p className="text-xs text-muted">
          Mua thêm {formatVnd(shipping.freeFrom - q.subtotal)} để được miễn phí vận chuyển.
        </p>
      )}
      <div className="flex justify-between border-t border-line pt-3 text-base">
        <dt className="font-semibold">Tổng cộng</dt>
        <dd className="font-serif text-2xl font-semibold text-gold">{formatVnd(q.total)}</dd>
      </div>
      {q.hasPreorder && (
        <p className="border border-gold/40 bg-gold-soft p-3 text-xs text-ivory/85">
          Giỏ có hàng đặt trước — thanh toán bằng chuyển khoản, cần chuyển trước{" "}
          <strong className="text-gold">{formatVnd(q.payNowByTransfer)}</strong> (gồm tiền cọc và phí ship).
        </p>
      )}
    </dl>
  );
}

export function CartView({ products, shipping }: { products: CardProduct[]; shipping: Shipping }) {
  const { lines, valid, invalid, q } = useCartQuote(products, shipping);

  if (lines.length === 0)
    return (
      <div className="py-16 text-center">
        <p className="serif-note text-3xl text-ivory/85">Giỏ hàng đang trống — chưa có câu chuyện nào được chọn.</p>
        <ButtonLink href="/cua-hang" className="mt-8">
          Khám phá cửa hàng
        </ButtonLink>
      </div>
    );

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_22rem]">
      <ul className="divide-y divide-line border-y border-line">
        {valid.map((l) => {
          const line = q.lines.find((x) => x.key === l.key)!;
          const img = l.product.media.find((m) => m.type === "image") ?? l.product.media[0];
          return (
            <li key={l.key} className="grid grid-cols-[5.5rem_1fr] gap-5 py-6 sm:grid-cols-[7rem_1fr_auto]">
              <Link href={`/san-pham/${l.slug}`} className="arch relative block aspect-[4/5] overflow-hidden border border-gold/25">
                <Image src={img.poster ?? img.src} alt={img.alt} fill sizes="112px" className="object-cover" />
              </Link>
              <div>
                <Link href={`/san-pham/${l.slug}`} className="display text-xl text-ivory hover:text-gold">
                  {l.product.name}
                </Link>
                {line.preorder && <p className="placard mt-1 text-gold">Đặt trước · cọc {formatVnd(line.deposit)}</p>}
                <ul className="mt-2 space-y-0.5 text-sm text-muted">
                  {describeSelections(l.product, l.options).map((d) => (
                    <li key={d.label}>
                      {d.label}: <span className="text-ivory/80">{d.value}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex items-center gap-4">
                  <div className="flex items-center border border-line">
                    <button type="button" aria-label={`Giảm số lượng ${l.product.name}`} onClick={() => cart.setQty(l.key, l.qty - 1)} className="size-10 hover:text-gold">
                      −
                    </button>
                    <span className="w-7 text-center text-sm">{l.qty}</span>
                    <button type="button" aria-label={`Tăng số lượng ${l.product.name}`} onClick={() => cart.setQty(l.key, l.qty + 1)} className="size-10 hover:text-gold">
                      +
                    </button>
                  </div>
                  <button type="button" onClick={() => cart.remove(l.key)} className="text-sm text-muted underline-offset-4 hover:text-danger hover:underline">
                    Xoá
                  </button>
                </div>
              </div>
              <p className="col-start-2 text-ivory sm:col-start-3 sm:text-right">{formatVnd(line.lineTotal)}</p>
            </li>
          );
        })}
        {invalid.map((l) => (
          <li key={l.key} className="flex items-center justify-between py-4 text-sm text-muted">
            <span>Một sản phẩm trong giỏ đã hết hàng hoặc không còn bán.</span>
            <button type="button" onClick={() => cart.remove(l.key)} className="text-gold underline underline-offset-4">
              Bỏ khỏi giỏ
            </button>
          </li>
        ))}
      </ul>

      <aside className="h-fit border border-line bg-surface/50 p-6 lg:sticky lg:top-28">
        <h2 className="display text-2xl text-ivory">Tóm tắt đơn</h2>
        <div className="mt-5">
          <Summary q={q} shipping={shipping} />
        </div>
        <ButtonLink href="/thanh-toan" variant="solid" className="mt-6 w-full" aria-disabled={valid.length === 0}>
          Tiến hành đặt hàng
        </ButtonLink>
        <Link href="/cua-hang" className="mt-4 block text-center text-sm text-muted hover:text-gold">
          ← Tiếp tục xem sản phẩm
        </Link>
      </aside>
    </div>
  );
}
