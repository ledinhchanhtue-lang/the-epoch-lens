"use client";

import { useRef, useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { ProductCard } from "@/components/product/ProductCard";
import type { CardProduct } from "@/lib/content/schema";

const TABS = [{ id: "ready" }, { id: "preorder" }] as const;

export function FeaturedTabs({ products }: { products: CardProduct[] }) {
  const { t } = useI18n();
  const [active, setActive] = useState<(typeof TABS)[number]["id"]>("ready");
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const list = products.filter((p) => p.status === active).slice(0, 4);

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = (i + (e.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length;
    setActive(TABS[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label={t.home.featuredTabs} className="flex gap-6 border-b border-line">
        {TABS.map((tab, i) => (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={active === tab.id}
            aria-controls={`panel-${tab.id}`}
            tabIndex={active === tab.id ? 0 : -1}
            onClick={() => setActive(tab.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className="-mb-px border-b-2 border-transparent pb-3 text-[0.78rem] font-semibold uppercase tracking-[0.16em] text-muted transition-colors hover:text-ivory aria-selected:border-gold aria-selected:text-gold"
          >
            {t.status[tab.id]}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${active}`} aria-labelledby={`tab-${active}`} className="mt-10">
        {list.length ? (
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {list.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        ) : (
          <p className="text-muted">{t.home.emptyTab}</p>
        )}
      </div>
    </div>
  );
}
