"use client";

import Image from "next/image";
import Link from "next/link";
import type { CardProduct } from "@/lib/content/schema";
import { useI18n } from "@/components/i18n/I18nProvider";
import { SampleTag, StatusBadge } from "@/components/ui/StatusBadge";

export function ProductCard({ product, priority = false }: { product: CardProduct; priority?: boolean }) {
  const { href, vnd } = useI18n();
  const images = product.media.filter((m) => m.type === "image");
  const [first, second] = images.length ? images : product.media;
  return (
    <article className="group">
      <Link href={href(`/san-pham/${product.slug}`)} className="block focus-visible:outline-offset-4">
        <div className="arch relative aspect-[4/5] overflow-hidden border border-gold/25 bg-surface">
          {first && (
            <Image
              src={first.type === "video" ? (first.poster ?? first.src) : first.src}
              alt={first.alt}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 24vw, (min-width: 640px) 45vw, 92vw"
              className="object-cover transition-transform duration-700 ease-calm group-hover:scale-[1.04]"
            />
          )}
          {second && second.type === "image" && (
            <Image
              src={second.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 24vw, (min-width: 640px) 45vw, 92vw"
              className="object-cover opacity-0 transition-opacity duration-700 ease-calm group-hover:opacity-100"
            />
          )}
          <div className="arch pointer-events-none absolute inset-2 border border-gold/0 transition-colors duration-500 group-hover:border-gold/60" />
          <StatusBadge
            status={product.status}
            preorder={product.preorder}
            className="absolute bottom-3 left-3 whitespace-nowrap tracking-[0.12em]!"
          />
          {product.sample && <SampleTag className="absolute left-1/2 top-4 -translate-x-1/2" />}
        </div>
        <div className="mt-4">
          <h3 className="display text-[1.35rem] text-ivory transition-colors duration-300 group-hover:text-gold">
            {product.name}
          </h3>
          <p className="serif-note mt-1 text-[1.08rem] text-muted">{product.hook}</p>
          <p className="mt-2 text-sm font-medium tracking-wide text-ivory">
            {product.compareAtPrice && (
              <s className="mr-2 text-muted">{vnd(product.compareAtPrice)}</s>
            )}
            {vnd(product.price)}
          </p>
        </div>
      </Link>
    </article>
  );
}
