import type { Metadata } from "next";
import { SearchView } from "@/components/search/SearchView";
import { Eyebrow } from "@/components/ui/Button";
import { getCardProducts, getStories, getText } from "@/lib/content";
import { langOf } from "@/lib/i18n/server";

type Props = PageProps<"/[lang]/tim-kiem">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getText(await langOf(params)).search.eyebrow, robots: { index: false } };
}

export default async function SearchPage({ params }: Props) {
  const lang = await langOf(params);
  const head = getText(lang).search;
  const stories = getStories(lang).map((s) => ({ slug: s.slug, title: s.title, excerpt: s.excerpt, text: s.body }));
  return (
    <div className="page pt-14">
      <Eyebrow>{head.eyebrow}</Eyebrow>
      <h1 className="display mt-3 text-5xl text-ivory">{head.title}</h1>
      <div className="mt-10">
        <SearchView products={getCardProducts(lang)} stories={stories} />
      </div>
    </div>
  );
}
