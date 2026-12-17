import type { Metadata } from "next";
import { ButtonLink, Eyebrow } from "@/components/ui/Button";
import { Crescent, StarGlyph } from "@/components/ui/icons";
import { Media } from "@/components/ui/Media";
import { getText } from "@/lib/content";
import { getI18n, langOf } from "@/lib/i18n/server";

type Props = PageProps<"/[lang]/ve-chung-toi">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = getI18n(await langOf(params));
  return { title: t.nav.about, description: t.meta.aboutDescription };
}

export default async function AboutPage({ params }: Props) {
  const lang = await langOf(params);
  const { href } = getI18n(lang);
  const a = getText(lang).about;
  return (
    <div>
      <section className="page relative pt-20 text-center">
        <Crescent className="mx-auto w-12 text-gold-bright drop-shadow-[0_0_20px_rgb(243_213_142/0.6)]" />
        <Eyebrow className="mt-8">{a.eyebrow}</Eyebrow>
        <h1 className="display mx-auto mt-5 max-w-4xl text-5xl text-ivory sm:text-7xl">{a.title}</h1>
        <p className="serif-note mx-auto mt-6 max-w-2xl text-3xl text-gold">{a.quote}</p>
        <p className="mx-auto mt-8 max-w-2xl text-ivory/75">{a.intro}</p>
      </section>

      {a.chapters.map((c, i) => (
        <section key={c.title} className="page mt-28 animate-rise">
          <div className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
            <Media
              media={{ type: "image", src: c.image, alt: c.imageAlt }}
              ratio="aspect-[4/3]"
              className="arch border border-gold/30"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
            <div>
              <Eyebrow>{c.eyebrow}</Eyebrow>
              <h2 className="display mt-3 text-4xl text-ivory">{c.title}</h2>
              <p className="mt-5 text-lg text-ivory/80">{c.body}</p>
            </div>
          </div>
        </section>
      ))}

      <section className="page mt-28">
        <div className="pattern-stars border border-line bg-surface/40 px-6 py-16 text-center sm:px-12">
          <StarGlyph size={16} className="mx-auto text-gold" />
          <h2 className="display mt-6 text-4xl text-ivory">{a.ctaTitle}</h2>
          <p className="mx-auto mt-4 max-w-xl text-ivory/75">{a.ctaBody}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href={href("/cua-hang")} variant="solid">
              {a.ctaShop}
            </ButtonLink>
            <ButtonLink href={href("/lien-he")}>{a.ctaCustom}</ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
