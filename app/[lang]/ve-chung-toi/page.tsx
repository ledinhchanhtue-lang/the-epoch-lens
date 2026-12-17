import type { Metadata } from "next";
import { Flourish } from "@/components/decor/Flourish";
import { HangingLantern } from "@/components/decor/Lantern";
import { PageHead } from "@/components/decor/PageHead";
import { ButtonLink, Eyebrow } from "@/components/ui/Button";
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
      <section className="page pt-8">
        <PageHead eyebrow={a.eyebrow} title={a.title} subtitle={a.quote} intro={a.intro} />
      </section>

      {a.chapters.map((c, i) => (
        <section key={c.title} className="page mt-14 animate-rise">
          <Flourish className="mb-14" />
          <div
            className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}
          >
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
        <div className="arch-wide relative overflow-hidden border border-gold/35 bg-surface/60 px-6 pb-16 pt-24 text-center sm:px-12">
          <div
            aria-hidden
            className="pattern-lattice pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_80%_at_50%_0%,black,transparent_85%)]"
          />
          <HangingLantern
            color="gold"
            className="absolute left-1/2 top-0 -translate-x-1/2"
            stringClass="h-6"
            lanternClass="w-8"
          />
          <h2 className="display relative mt-6 text-4xl text-ivory">{a.ctaTitle}</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-ivory/75">{a.ctaBody}</p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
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
