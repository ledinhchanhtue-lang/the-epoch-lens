import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyBox } from "@/components/product/BuyBox";
import { Gallery } from "@/components/product/Gallery";
import { ProductCard } from "@/components/product/ProductCard";
import { ReviewList } from "@/components/product/ReviewList";
import { Eyebrow } from "@/components/ui/Button";
import { StarGlyph } from "@/components/ui/icons";
import { Media } from "@/components/ui/Media";
import { SampleTag, StatusBadge } from "@/components/ui/StatusBadge";
import { StoryBody } from "@/components/ui/StoryBody";
import {
  getCategory,
  getProduct,
  getProducts,
  getProductsByCategory,
  getReviews,
  getSettings,
  getStory,
  toCard,
} from "@/lib/content";
import { getI18n, langOf } from "@/lib/i18n/server";

type Props = PageProps<"/[lang]/san-pham/[slug]">;

export const dynamicParams = false;

export function generateStaticParams() {
  return getProducts("vi").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct(await langOf(params), (await params).slug);
  return p ? { title: p.name, description: p.hook } : {};
}

export default async function ProductPage({ params }: Props) {
  const lang = await langOf(params);
  const { t, fill, href } = getI18n(lang);
  const product = getProduct(lang, (await params).slug);
  if (!product) notFound();
  const category = getCategory(lang, product.category)!;
  const reviews = getReviews(product.slug);
  const site = getSettings();
  const stories = product.relatedStories.map((slug) => getStory(lang, slug)).filter((s) => s !== undefined);
  const sameLine = getProductsByCategory(lang, product.category)
    .filter((p) => p.slug !== product.slug)
    .slice(0, 3)
    .map(toCard);
  const specs = Object.entries(product.specs).filter(([, v]) => v);
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <article>
      <nav aria-label={t.a11y.breadcrumb} className="page pt-8 text-xs text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href={href("/cua-hang")} className="hover:text-gold">
              {t.nav.shop}
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link href={href(`/cua-hang/${category.slug}`)} className="hover:text-gold">
              {category.name}
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="text-ivory/80">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="page mt-6 grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2.2fr)] lg:gap-14">
        <Gallery media={product.media} />

        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={product.status} preorder={product.preorder} />
            {product.sample && <SampleTag />}
          </div>
          <h1 className="display mt-4 text-5xl text-ivory">{product.name}</h1>
          <p className="serif-note mt-3 text-2xl text-gold/90">{product.hook}</p>
          {reviews.length > 0 && (
            <a href="#khach-ke" className="mt-3 inline-block text-sm text-muted hover:text-gold">
              <span className="text-gold">★ {avg.toFixed(1)}</span> · {fill(t.product.reviewCount, { n: reviews.length })}
            </a>
          )}
          <BuyBox product={toCard(product)} zaloHref={site.contact.zalo} />

          {specs.length > 0 && (
            <div className="mt-8 border-t border-line">
              {specs.map(([k, v], i) => (
                <details key={k} open={i === 0} className="group border-b border-line">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-sm text-ivory/85 hover:text-gold">
                    {t.product.specs[k as keyof typeof t.product.specs] ?? k}
                    <span aria-hidden className="text-gold transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="pb-4 text-sm text-muted">{v}</p>
                </details>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Lời tự sự của Người Kể Chuyện ── */}
      <section aria-labelledby="storyteller" className="page mt-28">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center gap-4 text-gold">
            <span className="h-px flex-1 bg-gold/40" />
            <StarGlyph size={14} />
            <span className="h-px flex-1 bg-gold/40" />
          </div>
          <Eyebrow className="mt-8 text-center">{t.product.noteEyebrow}</Eyebrow>
          <h2 id="storyteller" className="display mt-3 text-center text-4xl text-ivory">
            {t.product.noteTitle}
          </h2>
          <StoryBody body={product.body} className="mx-auto mt-10" />
        </div>
      </section>

      {/* ── Hành trình chế tác ── */}
      {product.journey && product.journey.length > 0 && (
        <section aria-labelledby="journey" className="page mt-28">
          <Eyebrow>{t.product.journeyEyebrow}</Eyebrow>
          <h2 id="journey" className="display mt-3 text-4xl text-ivory">
            {t.product.journeyTitle}
          </h2>
          <ol className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [scrollbar-width:thin]">
            {product.journey.map((j) => (
              <li key={j.step} className="w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-[31%]">
                <Media media={{ type: "image", src: j.media, alt: j.title }} ratio="aspect-[4/3]" sizes="(min-width: 1024px) 30vw, 78vw" />
                <p className="mt-4 font-serif text-5xl font-semibold leading-none text-gold/50">
                  {String(j.step).padStart(2, "0")}
                </p>
                <h3 className="display mt-2 text-xl text-ivory">{j.title}</h3>
                <p className="mt-1 text-sm text-muted">{j.caption}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* ── Bối cảnh lịch sử ── */}
      {product.historical && (
        <section aria-labelledby="history" className="page mt-28">
          <div className="pattern-stars border border-line bg-surface/40 p-8 sm:p-12">
            <Eyebrow>{t.product.historyEyebrow}</Eyebrow>
            <h2 id="history" className="display mt-3 text-3xl text-ivory">
              {product.historical.period}
            </h2>
            <p className="serif-note mt-2 text-xl text-gold/90">{product.historical.place}</p>
            <p className="placard mt-8 text-muted">{t.product.sources}</p>
            <ul className="mt-3 space-y-1 text-sm text-ivory/80">
              {product.historical.sources.map((s) => (
                <li key={s.title}>{s.url ? <a href={s.url} className="underline underline-offset-4 hover:text-gold">{s.title}</a> : s.title}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── Khách hàng kể lại ── */}
      <section aria-labelledby="khach-ke" id="khach-ke" className="page mt-28">
        <Eyebrow>{t.product.reviewsEyebrow}</Eyebrow>
        <h2 className="display mt-3 text-4xl text-ivory">{t.product.reviewsTitle}</h2>
        {reviews.length ? (
          <>
            {lang !== "vi" && <p className="mt-3 text-sm text-muted">{t.product.reviewsLanguage}</p>}
            <ReviewList lang={lang} reviews={reviews} className="mt-10" />
          </>
        ) : (
          <p className="mt-6 text-muted">{t.product.noReviews}</p>
        )}
      </section>

      {/* ── Liên quan ── */}
      {stories.length > 0 && (
        <section aria-labelledby="lien-quan" className="page mt-28">
          <Eyebrow>{t.product.readMore}</Eyebrow>
          <h2 id="lien-quan" className="display mt-3 text-4xl text-ivory">
            {t.product.relatedStories}
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {stories.map((s) => (
              <Link key={s.slug} href={href(`/cau-chuyen/${s.slug}`)} className="group grid grid-cols-[2fr_3fr] items-center gap-5 border border-line p-4 hover:border-gold/60">
                <Media media={{ type: "image", src: s.cover, alt: s.coverAlt }} ratio="aspect-[4/3]" sizes="240px" />
                <div>
                  <h3 className="display text-xl text-ivory group-hover:text-gold">{s.title}</h3>
                  <p className="mt-2 line-clamp-3 text-sm text-muted">{s.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
      {sameLine.length > 0 && (
        <section aria-labelledby="cung-dong" className="page mt-28">
          <Eyebrow>{category.name}</Eyebrow>
          <h2 id="cung-dong" className="display mt-3 text-4xl text-ivory">
            {t.product.sameLine}
          </h2>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {sameLine.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
