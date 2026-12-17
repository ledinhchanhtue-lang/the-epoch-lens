import type { Metadata } from "next";
import Link from "next/link";
import { Eyebrow } from "@/components/ui/Button";
import { Media } from "@/components/ui/Media";
import { getStories } from "@/lib/content";
import { formatDate, TOPIC_LABEL } from "@/lib/format";

export const metadata: Metadata = {
  title: "Câu chuyện",
  description: "Lịch sử, hậu trường chế tác và cảm hứng phía sau mỗi món đồ tí hon.",
};

export default function StoriesPage() {
  const [lead, ...rest] = getStories();
  return (
    <div className="page pt-14">
      <Eyebrow>Câu chuyện</Eyebrow>
      <h1 className="display mt-3 text-5xl text-ivory sm:text-6xl">Mỗi đêm một câu chuyện</h1>
      <p className="mt-4 max-w-2xl text-ivory/75">
        Như nàng Scheherazade kể chuyện qua nghìn lẻ một đêm, chúng tôi kể về lịch sử, hậu trường và cảm hứng phía sau
        từng món đồ tí hon.
      </p>

      {lead && (
        <Link href={`/cau-chuyen/${lead.slug}`} className="group mt-12 grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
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
              {TOPIC_LABEL[lead.topic]} · {lead.readingMinutes} phút đọc
            </p>
            <h2 className="display mt-3 text-4xl text-ivory group-hover:text-gold">{lead.title}</h2>
            <p className="mt-4 text-ivory/75">{lead.excerpt}</p>
            <p className="mt-4 text-xs text-muted">{formatDate(lead.publishedAt)}</p>
          </div>
        </Link>
      )}

      <div className="mt-20 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        {rest.map((s) => (
          <Link key={s.slug} href={`/cau-chuyen/${s.slug}`} className="group">
            <Media
              media={{ type: "image", src: s.cover, alt: s.coverAlt }}
              ratio="aspect-[16/10]"
              className="border border-gold/20"
              sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw"
              imgClassName="transition-transform duration-1000 ease-calm group-hover:scale-[1.03]"
            />
            <p className="placard mt-5 text-gold">
              {TOPIC_LABEL[s.topic]} · {s.readingMinutes} phút đọc
            </p>
            <h2 className="display mt-2 text-2xl text-ivory group-hover:text-gold">{s.title}</h2>
            <p className="mt-2 line-clamp-3 text-sm text-ivory/70">{s.excerpt}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
