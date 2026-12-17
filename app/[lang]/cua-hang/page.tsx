import type { Metadata } from "next";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import { Eyebrow } from "@/components/ui/Button";
import { getCardProducts, getCategories, getText } from "@/lib/content";
import { getI18n, langOf } from "@/lib/i18n/server";

type Props = PageProps<"/[lang]/cua-hang">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langOf(params);
  return { title: getI18n(lang).t.nav.shop, description: getI18n(lang).t.meta.shopDescription };
}

export default async function ShopPage({ params }: Props) {
  const lang = await langOf(params);
  const head = getText(lang).shop;
  return (
    <div className="page pt-14">
      <Eyebrow>{head.eyebrow}</Eyebrow>
      <h1 className="display mt-3 text-5xl text-ivory sm:text-6xl">{head.title}</h1>
      {head.intro && <p className="mt-4 max-w-2xl text-ivory/75">{head.intro}</p>}
      <div className="mt-10">
        <ShopBrowser
          products={getCardProducts(lang)}
          categories={getCategories(lang).map((c) => ({ slug: c.slug, name: c.name }))}
        />
      </div>
    </div>
  );
}
