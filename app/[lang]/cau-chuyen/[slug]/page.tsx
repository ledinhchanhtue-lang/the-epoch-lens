import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product/ProductCard";
import { Eyebrow } from "@/components/ui/Button";
import { StarGlyph } from "@/components/ui/icons";
import { Media } from "@/components/ui/Media";
import { StoryBody } from "@/components/ui/StoryBody";
import { getProduct, getStories, getStory, toCard } from "@/lib/content";
import { getI18n, langOf } from "@/lib/i18n/server";

type Props = PageProps<"/[lang]/cau-chuyen/[slug]">;

export const dynamicParams = false;

export function generateStaticParams() {
  return getStories("vi").map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getStory(await langOf(params), (await params).slug);
  return s ? { title: s.title, description: s.excerpt } : {};
}

export default async function StoryPage({ params }: Props) {
  const lang = await langOf(params);
  const { t, fill, href, date } = getI18n(lang);
  const story = getStory(lang, (await params).slug);
  if (!story) notFound();
  const products = story.products.map((slug) => getProduct(lang, slug)).filter((p) => p !== undefined).map(toCard);
  return (
    <article className="pt-14">
      <header className="page max-w-4xl! text-center">
        <Link href={href("/cau-chuyen")} className="placard text-muted hover:text-gold">
          {t.stories.back}
        </Link>
        <Eyebrow className="mt-6">
          {t.topics[story.topic]} · {fill(t.stories.minutes, { n: story.readingMinutes })} · {date(story.publishedAt)}
        </Eyebrow>
        <h1 className="display mt-4 text-5xl text-ivory sm:text-6xl">{story.title}</h1>
        <p className="serif-note mx-auto mt-5 max-w-2xl text-2xl text-gold/90">{story.excerpt}</p>
      </header>
      <div className="page mt-12">
        <Media
          media={{ type: "image", src: story.cover, alt: story.coverAlt }}
          ratio="aspect-[16/8]"
          className="arch-wide border border-gold/30"
          sizes="100vw"
          priority
        />
      </div>
      <div className="page mt-14">
        <StoryBody body={story.body} className="mx-auto" />
        <div className="mx-auto mt-16 flex max-w-[65ch] items-center gap-4 text-gold">
          <span className="h-px flex-1 bg-gold/40" />
          <StarGlyph size={14} />
          <span className="h-px flex-1 bg-gold/40" />
        </div>
      </div>
      {products.length > 0 && (
        <section aria-labelledby="trong-cau-chuyen" className="page mt-20">
          <Eyebrow>{t.stories.productsEyebrow}</Eyebrow>
          <h2 id="trong-cau-chuyen" className="display mt-3 text-3xl text-ivory">
            {t.stories.productsTitle}
          </h2>
          <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
