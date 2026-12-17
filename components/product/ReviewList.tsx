import Link from "next/link";
import { Media } from "@/components/ui/Media";
import { getProduct } from "@/lib/content";
import type { Review } from "@/lib/content/schema";
import { formatDate } from "@/lib/format";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="tracking-[0.2em] text-gold" aria-label={`${rating} trên 5 sao`}>
      {"★".repeat(rating)}
      <span className="text-line">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

/** Danh sách review — đã sắp xếp sẵn (có media trước) ở lớp dữ liệu */
export function ReviewList({
  reviews,
  showProduct = false,
  className = "",
}: {
  reviews: Review[];
  showProduct?: boolean;
  className?: string;
}) {
  return (
    <ul className={`grid gap-6 md:grid-cols-3 ${className}`}>
      {reviews.map((r, i) => {
        const product = showProduct ? getProduct(r.productSlug) : undefined;
        return (
          <li key={i} className="flex flex-col border border-line bg-surface/40">
            {r.media[0] && <Media media={r.media[0]} ratio="aspect-square" sizes="(min-width: 768px) 30vw, 100vw" />}
            <div className="flex flex-1 flex-col p-5">
              <Stars rating={r.rating} />
              <p className="mt-3 flex-1 text-[0.95rem] text-ivory/85">“{r.text}”</p>
              <p className="mt-4 text-xs text-muted">
                <span className="font-semibold text-ivory/80">{r.name}</span>
                {r.verified && <span className="ml-2 text-ok">· Đã mua hàng</span>} · {formatDate(r.date)}
                {r.sample && <span className="ml-2">· Mẫu</span>}
              </p>
              {product && (
                <Link href={`/san-pham/${product.slug}`} className="placard mt-3 text-gold hover:text-gold-bright">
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
