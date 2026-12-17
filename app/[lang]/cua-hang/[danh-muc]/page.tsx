import type { Metadata } from "next";
import { PageHead } from "@/components/decor/PageHead";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import { getCardProducts, getCategories, getCategory } from "@/lib/content";
import { getI18n, langOf } from "@/lib/i18n/server";

type Props = PageProps<"/[lang]/cua-hang/[danh-muc]">;

export const dynamicParams = false;

export function generateStaticParams() {
  return getCategories("vi").map((c) => ({ "danh-muc": c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCategory(await langOf(params), (await params)["danh-muc"]);
  return c ? { title: c.name, description: `${c.subtitle} ${c.intro}` } : {};
}

export default async function CategoryPage({ params }: Props) {
  const lang = await langOf(params);
  const { t, href } = getI18n(lang);
  const category = getCategory(lang, (await params)["danh-muc"]);
  if (!category) notFound();
  const products = getCardProducts(lang).filter((p) => p.category === category.slug);
  return (
    <div className="page pt-8">
      <nav aria-label={t.a11y.breadcrumb} className="text-xs text-muted">
        <Link href={href("/cua-hang")} className="hover:text-gold">
          {t.nav.shop}
        </Link>{" "}
        / <span className="text-ivory/80">{category.name}</span>
      </nav>
      <div className="mt-5">
        <PageHead eyebrow={t.shop.categoryEyebrow} title={category.name} subtitle={category.subtitle} intro={category.intro} />
      </div>
      <div className="mt-10">
        <ShopBrowser products={products} />
      </div>
    </div>
  );
}
