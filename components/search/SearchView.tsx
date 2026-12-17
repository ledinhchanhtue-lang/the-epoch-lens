"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { ProductCard } from "@/components/product/ProductCard";
import type { CardProduct } from "@/lib/content/schema";
import { normalizeVi } from "@/lib/format";

export type SearchStory = { slug: string; title: string; excerpt: string; text: string };

const EVT = "tel-search-change";
function subscribe(cb: () => void) {
  window.addEventListener("popstate", cb);
  window.addEventListener(EVT, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener(EVT, cb);
  };
}

/** Tìm không phân biệt dấu: "nguoi tang hinh" khớp "Người Tàng Hình" */
export function SearchView({ products, stories }: { products: CardProduct[]; stories: SearchStory[] }) {
  const { t, fill, href } = useI18n();
  const q = useSyncExternalStore(subscribe, () => new URLSearchParams(window.location.search).get("q") ?? "", () => "");
  const terms = normalizeVi(q).split(/\s+/).filter(Boolean);
  const match = (text: string) => {
    const t = normalizeVi(text);
    return terms.every((w) => t.includes(w));
  };
  const foundProducts = terms.length
    ? products.filter((p) => match([p.name, p.hook, p.category, ...p.tags].join(" ")))
    : [];
  const foundStories = terms.length ? stories.filter((s) => match(`${s.title} ${s.excerpt} ${s.text}`)) : [];

  const setQ = (v: string) => {
    const url = v ? `${window.location.pathname}?q=${encodeURIComponent(v)}` : window.location.pathname;
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event(EVT));
  };

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="max-w-2xl">
        <label htmlFor="q" className="sr-only">
          {t.search.label}
        </label>
        <input
          id="q"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.search.placeholder}
          autoFocus
          className="min-h-14 w-full border-b-2 border-gold/60 bg-transparent font-serif text-2xl text-ivory placeholder:text-muted/60 focus:border-gold focus:outline-none"
        />
      </form>

      {terms.length > 0 && (
        <p className="mt-6 text-sm text-muted" aria-live="polite">
          {fill(t.search.counts, { products: foundProducts.length, stories: foundStories.length })}
        </p>
      )}

      {foundProducts.length > 0 && (
        <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {foundProducts.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      )}
      {foundStories.length > 0 && (
        <ul className="mt-14 divide-y divide-line border-y border-line">
          {foundStories.map((s) => (
            <li key={s.slug}>
              <Link href={href(`/cau-chuyen/${s.slug}`)} className="group block py-5">
                <span className="display text-xl text-ivory group-hover:text-gold">{s.title}</span>
                <span className="mt-1 block text-sm text-muted">{s.excerpt}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {terms.length > 0 && !foundProducts.length && !foundStories.length && (
        <p className="mt-10 text-ivory/80">
          {fill(t.search.none, { q })}{" "}
          <Link href={href("/cua-hang")} className="text-gold underline underline-offset-4">
            {t.search.seeAll}
          </Link>
          .
        </p>
      )}
    </div>
  );
}
