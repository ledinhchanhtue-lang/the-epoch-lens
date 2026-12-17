import type { Metadata } from "next";
import Link from "next/link";
import { Eyebrow } from "@/components/ui/Button";
import { Media } from "@/components/ui/Media";
import { getStories, getText } from "@/lib/content";
import { getI18n, langOf } from "@/lib/i18n/server";

type Props = PageProps<"/[lang]/cau-chuyen">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = getI18n(await langOf(params));
  return { title: t.nav.stories, description: t.meta.storiesDescription };
}

export default async function StoriesPage({ params }: Props) {
  const lang = await langOf(params);
  const { t, fill, href, date } = getI18n(lang);
  const head = getText(lang).stories;
  const [lead, ...rest] = getStories(lang);
  return (
    <div className="page pt-14">
      <Eyebrow>{head.eyebrow}</Eyebrow>
      <h1 className="display mt-3 text-5xl text-ivory sm:text-6xl">{head.title}</h1>
      {head.intro && <p className="mt-4 max-w-2xl text-ivory/75">{head.intro}</p>}

      {lead && (
        <Link href={href(`/cau-chuyen/${lead.slug}`)} className="group mt-12 grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
          <Media
            media={{ type: "image", src: lead.cover, alt: lead.coverAlt }}
            ratio="aspect-[16/10]"
            className="arch border border-gold/30"
            sizes="(min-width: 1024px) 58vw, 100vw"
            imgClassName="transition-transform duration-1000 ease-calm group-hover:scale-[1.03]"
            priority
          />
          <div>
            <p className="placard text-gold">
              {t.topics[lead.topic]} · {fill(t.stories.minutes, { n: lead.readingMinutes })}
            </p>
            <h2 className="display mt-3 text-4xl text-ivory group-hover:text-gold">{lead.title}</h2>
            <p className="mt-4 text-ivory/75">{lead.excerpt}</p>
            <p className="mt-4 text-xs text-muted">{date(lead.publishedAt)}</p>
          </div>
        </Link>
      )}

      <div className="mt-20 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        {rest.map((s) => (
          <Link key={s.slug} href={href(`/cau-chuyen/${s.slug}`)} className="group">
            <Media
              media={{ type: "image", src: s.cover, alt: s.coverAlt }}
              ratio="aspect-[16/10]"
              className="border border-gold/20"
              sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw"
              imgClassName="transition-transform duration-1000 ease-calm group-hover:scale-[1.03]"
            />
            <p className="placard mt-5 text-gold">
              {t.topics[s.topic]} · {fill(t.stories.minutes, { n: s.readingMinutes })}
            </p>
            <h2 className="display mt-2 text-2xl text-ivory group-hover:text-gold">{s.title}</h2>
            <p className="mt-2 line-clamp-3 text-sm text-ivory/70">{s.excerpt}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
