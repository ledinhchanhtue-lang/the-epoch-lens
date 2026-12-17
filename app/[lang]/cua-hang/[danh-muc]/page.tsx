import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import { Eyebrow } from "@/components/ui/Button";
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
    <div className="page pt-14">
      <nav aria-label={t.a11y.breadcrumb} className="text-xs text-muted">
        <Link href={href("/cua-hang")} className="hover:text-gold">
          {t.nav.shop}
        </Link>{" "}
        / <span className="text-ivory/80">{category.name}</span>
      </nav>
      <Eyebrow className="mt-8">{t.shop.categoryEyebrow}</Eyebrow>
      <h1 className="display mt-3 text-5xl text-ivory sm:text-6xl">{category.name}</h1>
      <p className="serif-note mt-3 text-2xl text-gold">{category.subtitle}</p>
      <p className="mt-4 max-w-2xl text-ivory/75">{category.intro}</p>
      <div className="mt-10">
        <ShopBrowser products={products} />
      </div>
    </div>
  );
}
