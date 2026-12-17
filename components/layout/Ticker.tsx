import Link from "next/link";
import { StarGlyph } from "@/components/ui/icons";
import { getTickerQuotes } from "@/lib/content";
import { TickerFader } from "./TickerFader";

type Q = { text: string; slug?: string };

function QuoteItem({ q, hidden }: { q: Q; hidden: boolean }) {
  const cls = "serif-note whitespace-nowrap px-8 text-[1.02rem] text-ivory/80 transition-colors hover:text-gold";
  return q.slug ? (
    <Link href={`/san-pham/${q.slug}`} tabIndex={hidden ? -1 : undefined} className={cls}>
      “{q.text}”
    </Link>
  ) : (
    <span className={cls}>“{q.text}”</span>
  );
}

/** Dải trích dẫn chạy ngang dưới header. Dừng khi hover/focus; giảm chuyển động → đứng yên, đổi câu bằng fade. */
export function Ticker() {
  const quotes = getTickerQuotes();
  const items: Q[] = [];
  while (items.length < Math.max(6, quotes.length)) items.push(...quotes);

  return (
    <section aria-label="Trích dẫn từ các câu chuyện" className="border-b border-line/70 bg-surface/40">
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
                    <QuoteItem q={q} hidden={hidden} />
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
