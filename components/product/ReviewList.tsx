import Link from "next/link";
import { Media } from "@/components/ui/Media";
import { getProduct } from "@/lib/content";
import type { Review } from "@/lib/content/schema";
import type { Lang } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";

function Stars({ rating, label }: { rating: number; label: string }) {
  return (
    <span className="tracking-[0.2em] text-gold" aria-label={label}>
      {"★".repeat(rating)}
      <span className="text-line">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

/** Danh sách review — đã sắp xếp sẵn (có media trước) ở lớp dữ liệu */
export function ReviewList({
  lang,
  reviews,
  showProduct = false,
  className = "",
}: {
  lang: Lang;
  reviews: Review[];
  showProduct?: boolean;
  className?: string;
}) {
  const { t, fill, href, date } = getI18n(lang);
  return (
    <ul className={`grid gap-6 md:grid-cols-3 ${className}`}>
      {reviews.map((r, i) => {
        const product = showProduct ? getProduct(lang, r.productSlug) : undefined;
        return (
          <li key={i} className="flex flex-col border border-line bg-surface/40">
            {r.media[0] && <Media media={r.media[0]} ratio="aspect-square" sizes="(min-width: 768px) 30vw, 100vw" />}
            <div className="flex flex-1 flex-col p-5">
              <Stars rating={r.rating} label={fill(t.reviews.stars, { n: r.rating })} />
              <p lang="vi" className="mt-3 flex-1 text-[0.95rem] text-ivory/85">“{r.text}”</p>
              <p className="mt-4 text-xs text-muted">
                <span className="font-semibold text-ivory/80">{r.name}</span>
                {r.verified && <span className="ml-2 text-ok">· {t.reviews.verified}</span>} · {date(r.date)}
                {r.sample && <span className="ml-2">· {t.reviews.sample}</span>}
              </p>
              {product && (
                <Link href={href(`/san-pham/${product.slug}`)} className="placard mt-3 text-gold hover:text-gold-bright">
                  {product.name} →
                </Link>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
