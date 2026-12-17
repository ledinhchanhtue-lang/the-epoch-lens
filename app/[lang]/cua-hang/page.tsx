import type { Metadata } from "next";
import { PageHead } from "@/components/decor/PageHead";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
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
    <div className="page pt-8">
      <PageHead eyebrow={head.eyebrow} title={head.title} intro={head.intro} />
      <div className="mt-10">
        <ShopBrowser
          products={getCardProducts(lang)}
          categories={getCategories(lang).map((c) => ({ slug: c.slug, name: c.name }))}
        />
      </div>
    </div>
  );
}
