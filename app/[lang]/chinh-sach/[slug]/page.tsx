import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Eyebrow } from "@/components/ui/Button";
import { StoryBody } from "@/components/ui/StoryBody";
import { getSettings, getText, POLICY_SLUGS, type PolicySlug } from "@/lib/content";
import type { Lang } from "@/lib/i18n/config";
import { getI18n, langOf } from "@/lib/i18n/server";

type Props = PageProps<"/[lang]/chinh-sach/[slug]">;

/** Nội dung chính sách nằm trong content/text/{vi,en}.json — {phi_ship}, {hotline}… tự thay bằng cài đặt shop */
function policy(lang: Lang, slug: string) {
  if (!(POLICY_SLUGS as readonly string[]).includes(slug)) return undefined;
  const p = getText(lang).policies[slug as PolicySlug];
  const s = getSettings();
  const { vnd, fill } = getI18n(lang);
  return {
    ...p,
    body: fill(p.body, {
      phi_ship: vnd(s.shippingFee),
      mien_phi_tu: s.freeShippingFrom ? vnd(s.freeShippingFrom) : "—",
      hotline: s.contact.hotline,
      email: s.contact.email,
    }),
  };
}

export const dynamicParams = false;

export function generateStaticParams() {
  return POLICY_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = policy(await langOf(params), (await params).slug);
  return p ? { title: p.title } : {};
}

export default async function PolicyPage({ params }: Props) {
  const lang = await langOf(params);
  const { t } = getI18n(lang);
  const p = policy(lang, (await params).slug);
  if (!p) notFound();
  return (
    <div className="page pt-14">
      <div className="mx-auto max-w-[65ch]">
        <Eyebrow>{t.policy.eyebrow}</Eyebrow>
        <h1 className="display mt-3 text-5xl text-ivory">{p.title}</h1>
        {p.draft && (
          <p className="mt-4 border border-gold/40 bg-gold-soft px-3 py-2 text-xs text-ivory/85">{t.policy.draft}</p>
        )}
      </div>
      <StoryBody body={p.body} className="mx-auto mt-10" />
    </div>
  );
}
