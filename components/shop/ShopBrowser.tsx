"use client";

import { useSyncExternalStore } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { ProductCard } from "@/components/product/ProductCard";
import type { CardProduct } from "@/lib/content/schema";

/** Bộ lọc lưu trên URL (?trang-thai=…&gia=…) để chia sẻ được link đã lọc. */
const STATUS = ["", "ready", "preorder", "soldout"] as const;
const PRICE = [
  { v: "", key: "allPrices", test: () => true },
  { v: "duoi-1tr", key: "under1m", test: (n: number) => n < 1_000_000 },
  { v: "1-5tr", key: "from1to5m", test: (n: number) => n >= 1_000_000 && n <= 5_000_000 },
  { v: "tren-5tr", key: "over5m", test: (n: number) => n > 5_000_000 },
] as const;
const SORT = [
  { v: "", key: "featured" },
  { v: "gia-tang", key: "priceAsc" },
  { v: "gia-giam", key: "priceDesc" },
] as const;

const URL_EVENT = "tel-url-change";
function subscribe(cb: () => void) {
  window.addEventListener("popstate", cb);
  window.addEventListener(URL_EVENT, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener(URL_EVENT, cb);
  };
}

export function ShopBrowser({
  products,
  categories,
}: {
  products: CardProduct[];
  categories?: { slug: string; name: string }[];
}) {
  const { t, fill } = useI18n();
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  const q = new URLSearchParams(search);
  const f = {
    dong: q.get("dong") ?? "",
    status: q.get("trang-thai") ?? "",
    gia: q.get("gia") ?? "",
    tuyBien: q.get("tuy-bien") === "1",
    sort: q.get("sap-xep") ?? "",
  };

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
    window.dispatchEvent(new Event(URL_EVENT));
  };
  const clear = () => {
    window.history.replaceState(null, "", window.location.pathname);
    window.dispatchEvent(new Event(URL_EVENT));
  };

  const priceTest: (n: number) => boolean = PRICE.find((p) => p.v === f.gia)?.test ?? (() => true);
  let list = products.filter(
    (p) =>
      (!f.dong || p.category === f.dong) &&
      (!f.status || p.status === f.status) &&
      priceTest(p.price) &&
      (!f.tuyBien || p.options.length > 0),
  );
  if (f.sort === "gia-tang") list = [...list].sort((a, b) => a.price - b.price);
  else if (f.sort === "gia-giam") list = [...list].sort((a, b) => b.price - a.price);
  else list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  const filtered = Boolean(f.dong || f.status || f.gia || f.tuyBien);

  const chip = (active: boolean) =>
    `min-h-10 border px-4 text-[0.72rem] font-semibold uppercase tracking-[0.14em] transition-colors ${
      active ? "border-gold bg-gold text-canvas" : "border-line text-ivory/75 hover:border-gold/60 hover:text-ivory"
    }`;

  return (
    <div>
      <div className="space-y-4 border-y border-line py-5">
        {categories && (
          <div role="group" aria-label={t.shop.linesLabel} className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={!f.dong} onClick={() => update("dong", "")} className={chip(!f.dong)}>
              {t.shop.allLines}
            </button>
            {categories.map((c) => (
              <button key={c.slug} type="button" aria-pressed={f.dong === c.slug} onClick={() => update("dong", c.slug)} className={chip(f.dong === c.slug)}>
                {c.name}
              </button>
            ))}
          </div>
        )}
        <div role="group" aria-label={t.shop.statusLabel} className="flex flex-wrap gap-2">
          {STATUS.map((s) => (
            <button key={s} type="button" aria-pressed={f.status === s} onClick={() => update("trang-thai", s)} className={chip(f.status === s)}>
              {s ? t.status[s] : t.shop.all}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <label className="flex items-center gap-2 text-muted">
            {t.shop.price}
            <select value={f.gia} onChange={(e) => update("gia", e.target.value)} className="min-h-10 border border-muted/60 bg-canvas px-2 text-ivory focus:border-gold focus:outline-none">
              {PRICE.map((p) => (
                <option key={p.v} value={p.v}>
                  {t.shop[p.key]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-muted">
            {t.shop.sort}
            <select value={f.sort} onChange={(e) => update("sap-xep", e.target.value)} className="min-h-10 border border-muted/60 bg-canvas px-2 text-ivory focus:border-gold focus:outline-none">
              {SORT.map((s) => (
                <option key={s.v} value={s.v}>
                  {t.shop[s.key]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-ivory/80">
            <input type="checkbox" checked={f.tuyBien} onChange={(e) => update("tuy-bien", e.target.checked ? "1" : "")} className="size-4 accent-gold" />
            {t.shop.customizable}
          </label>
          <p className="ml-auto text-muted" aria-live="polite">
            {fill(t.shop.count, { n: list.length })}
          </p>
        </div>
      </div>

      {list.length ? (
        <div className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((p, i) => (
            <ProductCard key={p.slug} product={p} priority={i < 4} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center">
          <p className="text-ivory/80">{t.shop.noMatch}</p>
          {filtered && (
            <button type="button" onClick={clear} className="mt-4 text-sm text-gold underline underline-offset-4">
              {t.shop.clearFilters}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
