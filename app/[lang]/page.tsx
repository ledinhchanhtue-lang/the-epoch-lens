import Image from "next/image";
import Link from "next/link";
import { Flourish } from "@/components/decor/Flourish";
import { HangingLantern } from "@/components/decor/Lantern";
import { FeaturedTabs } from "@/components/home/FeaturedTabs";
import { GhostPiano } from "@/components/home/GhostPiano";
import { ReviewList } from "@/components/product/ReviewList";
import { ButtonLink, Eyebrow } from "@/components/ui/Button";
import { ArrowIcon, Crescent, StarGlyph } from "@/components/ui/icons";
import { Media } from "@/components/ui/Media";
import {
  getCardProducts,
  getCategories,
  getProducts,
  getReviews,
  getSettings,
  getStoryOfMonth,
  getText,
} from "@/lib/content";
import { getI18n, langOf } from "@/lib/i18n/server";

const HERO_STARS = [
  { x: "12%", y: "18%", s: 10, d: "0s" },
  { x: "22%", y: "34%", s: 6, d: "1.2s" },
  { x: "31%", y: "12%", s: 8, d: "2.1s" },
  { x: "68%", y: "22%", s: 7, d: "0.6s" },
  { x: "78%", y: "40%", s: 9, d: "1.8s" },
  { x: "88%", y: "30%", s: 6, d: "2.8s" },
  { x: "6%", y: "44%", s: 7, d: "3.1s" },
];

export default async function Home({ params }: PageProps<"/[lang]">) {
  const lang = await langOf(params);
  const { t, href } = getI18n(lang);
  const site = getSettings();
  const text = getText(lang).home;
  const categories = getCategories(lang);
  const story = getStoryOfMonth(lang);
  const piano = getProducts(lang).find((p) => p.slug === "nguoi-tang-hinh") ?? getProducts(lang)[0];
  const featured = getCardProducts(lang).sort((a, b) => Number(b.featured) - Number(a.featured));
  const reviews = getReviews()
    .filter((r) => r.media.length)
    .slice(0, 3);

  return (
    <>
      {/* ── Hero: luận điểm của cả site — một cây đàn tự chơi ── */}
      <section data-theme="dark" className="page pt-6 lg:pt-10">
        <div className="arch-wide relative overflow-hidden border border-gold/35 bg-[radial-gradient(ellipse_70%_55%_at_50%_100%,rgb(224_183_94/0.28),transparent_70%),radial-gradient(ellipse_90%_70%_at_50%_0%,#3a2270,#1b0f33_70%)] px-5 pb-10 pt-24 shadow-[0_0_80px_-20px_rgb(155_108_242/0.45)] sm:px-10 lg:pt-32">
          <div
            aria-hidden
            className="pattern-stars pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
          />
          <Crescent className="pointer-events-none absolute left-1/2 top-6 w-10 -translate-x-1/2 text-gold-bright drop-shadow-[0_0_24px_rgb(243_213_142/0.7)] sm:top-8 sm:w-14" />
          {HERO_STARS.map((st, i) => (
            <StarGlyph
              key={i}
              size={st.s}
              className="pointer-events-none absolute animate-twinkle text-gold-bright"
              style={{ left: st.x, top: st.y, animationDelay: st.d }}
            />
          ))}
          <HangingLantern
            color="rose"
            className="absolute left-[7%] top-0 sm:left-[12%]"
            stringClass="h-10 sm:h-24"
            lanternClass="w-7 sm:w-11"
          />
          <HangingLantern
            color="teal"
            className="absolute right-[7%] top-0 sm:right-[12%]"
            stringClass="h-16 sm:h-36"
            lanternClass="w-6 sm:w-9"
            delay="-2.5s"
          />
          <HangingLantern
            color="gold"
            className="absolute left-[24%] top-0 hidden md:flex"
            stringClass="h-12"
            lanternClass="w-6"
            delay="-1.2s"
          />
          <HangingLantern
            color="violet"
            className="absolute right-[25%] top-0 hidden md:flex"
            stringClass="h-8"
            lanternClass="w-5"
            delay="-3.6s"
          />
          {site.heroVideo && (
            <video
              src={site.heroVideo}
              poster={site.heroPoster}
              autoPlay
              muted
              loop
              playsInline
              aria-hidden
              className="absolute inset-0 size-full object-cover opacity-40 motion-reduce:hidden"
            />
          )}
          <div className="relative mx-auto max-w-4xl text-center">
            <Eyebrow className="animate-rise">
              {site.brandName} · {site.concept}
            </Eyebrow>
            <h1
              className="display mt-6 animate-rise text-[2.4rem] text-ivory sm:text-6xl lg:text-[4.6rem]"
              style={{ animationDelay: "120ms" }}
            >
              {text.heroHeadline}
            </h1>
            <div className="mt-9 animate-rise" style={{ animationDelay: "240ms" }}>
              <ButtonLink href={href("/cua-hang")}>{text.heroCta}</ButtonLink>
            </div>
          </div>

          <div className="relative mx-auto mt-14 max-w-5xl lg:mt-20">
            <GhostPiano />
            <p className="serif-note mt-8 text-center text-lg text-ivory/75">
              {text.pianoCaption}{" "}
              <Link
                href={href(`/san-pham/${piano.slug}`)}
                className="whitespace-nowrap text-gold underline-offset-4 hover:underline"
              >
                {text.pianoLink}
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* ── Ba dòng sản phẩm ── */}
      <section aria-labelledby="dong-san-pham" className="page mt-24">
        <h2 id="dong-san-pham" className="sr-only">
          {t.a11y.productLines}
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {categories.map((c, i) => (
            <Link
              key={c.slug}
              href={href(`/cua-hang/${c.slug}`)}
              data-theme="dark"
              className="arch group relative block aspect-square overflow-hidden sm:aspect-[4/5] border border-gold/30 bg-surface"
            >
              <Image
                src={c.cover}
                alt={c.coverAlt}
                fill
                priority={i === 0}
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover transition-transform duration-1000 ease-calm group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
              <div className="arch pointer-events-none absolute inset-3 border border-gold/0 transition-colors duration-500 group-hover:border-gold/70" />
              <div className="absolute inset-x-0 bottom-0 p-6 pb-10 text-center sm:p-7 sm:pb-14">
                <h3 className="display text-3xl text-ivory">{c.name}</h3>
                <p className="serif-note mt-2 text-lg text-gold">{c.subtitle}</p>
              </div>
              <span className="placard absolute inset-x-0 bottom-6 text-center text-ivory/0 transition-colors duration-500 group-hover:text-ivory/90">
                {text.categoryHover}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Story of the Month ── */}
      {story && (
        <section aria-labelledby="story-of-month" className="page mt-16">
          <Flourish className="mb-16" />
          <div className="grid items-center gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
            <Link href={href(`/cau-chuyen/${story.slug}`)} className="group block overflow-hidden">
              <Media
                media={{ type: "image", src: story.cover, alt: story.coverAlt }}
                ratio="aspect-[16/10]"
                sizes="(min-width: 1024px) 55vw, 100vw"
                imgClassName="transition-transform duration-1000 ease-calm group-hover:scale-[1.03]"
              />
            </Link>
            <div>
              <Eyebrow>{text.storyEyebrow}</Eyebrow>
              <h2 id="story-of-month" className="display mt-4 text-4xl text-ivory lg:text-5xl">
                {story.title}
              </h2>
              <p className="mt-5 text-ivory/75">{story.excerpt}</p>
              <ButtonLink href={href(`/cau-chuyen/${story.slug}`)} className="mt-8">
                {text.storyCta}
              </ButtonLink>
            </div>
          </div>
        </section>
      )}

      {/* ── Sản phẩm nổi bật ── */}
      <section aria-labelledby="noi-bat" className="page mt-16">
        <Flourish className="mb-16" />
        <div className="mb-8 flex items-end justify-between gap-6">
          <div>
            <Eyebrow>{text.featuredEyebrow}</Eyebrow>
            <h2 id="noi-bat" className="display mt-3 text-4xl text-ivory">
              {text.featuredTitle}
            </h2>
          </div>
          <Link
            href={href("/cua-hang")}
            className="hidden items-center gap-2 text-sm text-gold hover:text-gold-bright sm:flex"
          >
            {text.featuredAll} <ArrowIcon width={16} height={16} />
          </Link>
        </div>
        <FeaturedTabs products={featured} />
      </section>

      {/* ── Khách hàng kể lại ── */}
      {reviews.length > 0 && (
        <section aria-labelledby="khach-ke" className="page mt-16">
          <Flourish className="mb-16" />
          <Eyebrow>{text.reviewsEyebrow}</Eyebrow>
          <h2 id="khach-ke" className="display mt-3 text-4xl text-ivory">
            {text.reviewsTitle}
          </h2>
          <ReviewList lang={lang} reviews={reviews} showProduct className="mt-10" />
        </section>
      )}

      {/* ── Triết lý ── */}
      <section className="page mt-28 text-center">
        <div className="arch-wide relative overflow-hidden border border-gold/35 bg-surface/60 px-6 pb-16 pt-28 sm:px-12">
          <div
            aria-hidden
            className="pattern-lattice pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_80%_at_50%_0%,black,transparent_85%)]"
          />
          <HangingLantern
            color="gold"
            className="absolute left-1/2 top-0 -translate-x-1/2"
            stringClass="h-8"
            lanternClass="w-9"
          />
          <HangingLantern
            color="rose"
            className="absolute left-[14%] top-0 hidden sm:flex"
            stringClass="h-5"
            lanternClass="w-6"
            delay="-1.8s"
          />
          <HangingLantern
            color="teal"
            className="absolute right-[14%] top-0 hidden sm:flex"
            stringClass="h-10"
            lanternClass="w-6"
            delay="-3s"
          />
          <p className="serif-note relative mx-auto max-w-3xl text-3xl text-ivory/85 sm:text-4xl">
            “{text.quote}”
          </p>
          <Link
            href={href("/ve-chung-toi")}
            className="placard relative mt-8 inline-block text-gold hover:text-gold-bright"
          >
            {text.quoteLink}
          </Link>
        </div>
      </section>
    </>
  );
}
