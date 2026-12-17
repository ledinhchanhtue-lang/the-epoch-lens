import type { Metadata } from "next";
import { SearchView } from "@/components/search/SearchView";
import { Eyebrow } from "@/components/ui/Button";
import { getCardProducts, getStories } from "@/lib/content";

export const metadata: Metadata = { title: "Tìm kiếm", robots: { index: false } };

export default function SearchPage() {
  const stories = getStories().map((s) => ({ slug: s.slug, title: s.title, excerpt: s.excerpt, text: s.body }));
  return (
    <div className="page pt-14">
      <Eyebrow>Tìm kiếm</Eyebrow>
      <h1 className="display mt-3 text-5xl text-ivory">Bạn đang tìm câu chuyện nào?</h1>
      <div className="mt-10">
        <SearchView products={getCardProducts()} stories={stories} />
      </div>
    </div>
  );
}
