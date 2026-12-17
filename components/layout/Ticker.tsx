import Link from "next/link";
import { StarGlyph } from "@/components/ui/icons";
import { getTickerQuotes } from "@/lib/content";
import type { Lang } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { TickerFader } from "./TickerFader";

type Q = { text: string; slug?: string };

function QuoteItem({ q, hidden, href }: { q: Q; hidden: boolean; href: (p: string) => string }) {
  const cls = "serif-note whitespace-nowrap px-8 text-[1.02rem] text-ivory/80 transition-colors hover:text-gold";
  return q.slug ? (
    <Link href={href(`/san-pham/${q.slug}`)} tabIndex={hidden ? -1 : undefined} className={cls}>
      “{q.text}”
    </Link>
  ) : (
    <span className={cls}>“{q.text}”</span>
  );
}

/** Dải trích dẫn chạy ngang dưới header. Dừng khi hover/focus; giảm chuyển động → đứng yên, đổi câu bằng fade. */
export function Ticker({ lang }: { lang: Lang }) {
  const { t, href } = getI18n(lang);
  const quotes = getTickerQuotes(lang);
  const items: Q[] = [];
  while (items.length < Math.max(6, quotes.length)) items.push(...quotes);

  return (
    <section aria-label={t.a11y.ticker} className="border-b border-line/70 bg-surface/40">
      <div className="fade-edges overflow-hidden motion-reduce:hidden">
        <div
          className="flex w-max animate-marquee py-2.5 hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]"
          style={{ animationDuration: `${items.length * 9}s` }}
        >
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1 || undefined} className="flex shrink-0 items-center">
              {items.map((q, i) => {
                const hidden = copy === 1 || i >= quotes.length;
                return (
                  <li key={i} aria-hidden={(copy === 0 && hidden) || undefined} className="flex items-center">
                    <QuoteItem q={q} hidden={hidden} href={href} />
                    <StarGlyph className="text-gold/70" />
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </div>
      <TickerFader quotes={quotes} />
    </section>
  );
}
