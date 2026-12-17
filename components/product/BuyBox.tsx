"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { buttonClass } from "@/components/ui/Button";
import { cart } from "@/lib/cart";
import type { CardProduct } from "@/lib/content/schema";
import { defaultSelections, unitPrice, validateSelections, type Selections } from "@/lib/pricing";

export function BuyBox({ product, zaloHref }: { product: CardProduct; zaloHref: string }) {
  const router = useRouter();
  const { t, fill, href, vnd, eta } = useI18n();
  const [sel, setSel] = useState<Selections>(() => defaultSelections(product));
  const [qty, setQty] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [added, setAdded] = useState(false);

  const price = unitPrice(product, sel);
  const soldOut = product.status === "soldout";
  const pre = product.status === "preorder" ? product.preorder : undefined;

  const set = (id: string, v: string) => {
    setSel((s) => ({ ...s, [id]: v }));
    setErrors((e) => ({ ...e, [id]: "" }));
    setAdded(false);
  };

  const add = (thenCheckout: boolean) => {
    const errs = validateSelections(product, sel, t.options);
    if (Object.values(errs).some(Boolean)) {
      setErrors(errs);
      return;
    }
    cart.add(product.slug, sel, qty);
    if (thenCheckout) router.push(href("/thanh-toan"));
    else setAdded(true);
  };

  return (
    <div className="mt-6 space-y-6">
      <div>
        <p className="font-serif text-4xl font-semibold text-ivory">
          {product.compareAtPrice && (
            <s className="mr-3 text-2xl font-medium text-muted">{vnd(product.compareAtPrice)}</s>
          )}
          {vnd(price)}
        </p>
        {pre && (
          <p className="mt-2 text-sm text-ivory/80">
            {t.buy.preorderEta} <strong className="text-gold">{eta(pre.etaMonth)}</strong> ·{" "}
            {fill(t.buy.deposit, {
              percent: pre.depositPercent,
              amount: vnd(Math.round((price * pre.depositPercent) / 100 / 1000) * 1000),
            })}
            {pre.slotsLeft !== undefined && <> · {fill(t.buy.slotsLeft, { n: pre.slotsLeft })}</>}
          </p>
        )}
      </div>

      {product.options.map((o) => (
        <div key={o.id}>
          {o.type === "select" ? (
            <fieldset>
              <legend className="placard mb-3 text-muted">
                {o.label}
                {o.required && <span className="text-gold"> *</span>}
              </legend>
              <div className="flex flex-wrap gap-2">
                {o.choices.map((c) => (
                  <label
                    key={c.label}
                    className="cursor-pointer border border-line px-4 py-2 text-sm text-ivory/85 transition-colors has-checked:border-gold has-checked:bg-gold-soft has-checked:text-ivory has-focus-visible:outline-2 has-focus-visible:outline-gold hover:border-gold/60"
                  >
                    <input
                      type="radio"
                      name={o.id}
                      value={c.label}
                      checked={sel[o.id] === c.label}
                      onChange={() => set(o.id, c.label)}
                      className="sr-only"
                    />
                    {c.display ?? c.label}
                    {c.priceDelta > 0 && <span className="ml-1.5 text-gold">+{vnd(c.priceDelta)}</span>}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : (
            <div>
              <label htmlFor={`opt-${o.id}`} className="placard mb-2 block text-muted">
                {o.label}
                {o.required && <span className="text-gold"> *</span>}
                {o.priceDelta ? <span className="ml-2 normal-case tracking-normal text-gold">+{vnd(o.priceDelta)}</span> : null}
              </label>
              {o.type === "textarea" ? (
                <textarea
                  id={`opt-${o.id}`}
                  rows={3}
                  maxLength={o.maxLength}
                  value={sel[o.id] ?? ""}
                  onChange={(e) => set(o.id, e.target.value)}
                  aria-describedby={`opt-${o.id}-hint`}
                  className="w-full border border-muted/60 bg-canvas/60 px-3 py-2 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              ) : (
                <input
                  id={`opt-${o.id}`}
                  maxLength={o.maxLength}
                  value={sel[o.id] ?? ""}
                  onChange={(e) => set(o.id, e.target.value)}
                  aria-describedby={`opt-${o.id}-hint`}
                  className="min-h-11 w-full border border-muted/60 bg-canvas/60 px-3 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              )}
              <p id={`opt-${o.id}-hint`} className="mt-1 flex justify-between gap-4 text-xs text-muted">
                <span>{o.help}</span>
                <span className="shrink-0">
                  {(sel[o.id] ?? "").length}/{o.maxLength}
                </span>
              </p>
            </div>
          )}
          {errors[o.id] && (
            <p className="mt-1.5 text-sm text-danger" role="alert">
              {errors[o.id]}
            </p>
          )}
        </div>
      ))}

      {soldOut ? (
        <div className="space-y-3">
          <button type="button" disabled className={buttonClass("solid", "w-full")}>
            {t.buy.soldOut}
          </button>
          <Link href={href("/lien-he")} className="block text-center text-sm text-gold hover:text-gold-bright">
            {t.buy.notifyMe}
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex gap-3">
            <div className="flex items-center border border-line">
              <button type="button" aria-label={t.buy.decrease} onClick={() => setQty((q) => Math.max(1, q - 1))} className="size-11 text-lg hover:text-gold">
                −
              </button>
              <span className="w-8 text-center" aria-live="polite" aria-label={fill(t.buy.quantity, { n: qty })}>
                {qty}
              </span>
              <button type="button" aria-label={t.buy.increase} onClick={() => setQty((q) => Math.min(20, q + 1))} className="size-11 text-lg hover:text-gold">
                +
              </button>
            </div>
            <button type="button" onClick={() => add(false)} className={buttonClass("solid", "flex-1")}>
              {t.buy.addToCart}
            </button>
          </div>
          <button type="button" onClick={() => add(true)} className={buttonClass("outline", "w-full")}>
            {pre ? t.buy.preorderNow : t.buy.buyNow}
          </button>
          <p aria-live="polite" className="min-h-6 text-sm">
            {added && (
              <span className="text-ok">
                {t.buy.added}{" "}
                <Link href={href("/gio-hang")} className="text-gold underline underline-offset-4">
                  {t.buy.viewCart}
                </Link>
              </span>
            )}
          </p>
          <a href={zaloHref} className="block text-sm text-muted hover:text-gold">
            {t.buy.askZalo}
          </a>
        </div>
      )}
    </div>
  );
}
