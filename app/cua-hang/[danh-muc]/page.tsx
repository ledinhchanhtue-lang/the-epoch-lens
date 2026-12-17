import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import { Eyebrow } from "@/components/ui/Button";
import { getCardProducts, getCategories, getCategory } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCategories().map((c) => ({ "danh-muc": c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/cua-hang/[danh-muc]">): Promise<Metadata> {
  const c = getCategory((await params)["danh-muc"]);
  return c ? { title: c.name, description: `${c.subtitle} ${c.intro}` } : {};
}

export default async function CategoryPage({ params }: PageProps<"/cua-hang/[danh-muc]">) {
  const category = getCategory((await params)["danh-muc"]);
  if (!category) notFound();
  const products = getCardProducts().filter((p) => p.category === category.slug);
  return (
    <div className="page pt-14">
      <nav aria-label="Đường dẫn" className="text-xs text-muted">
        <Link href="/cua-hang" className="hover:text-gold">
          Cửa hàng
        </Link>{" "}
        / <span className="text-ivory/80">{category.name}</span>
      </nav>
      <Eyebrow className="mt-8">Dòng sản phẩm</Eyebrow>
      <h1 className="display mt-3 text-5xl text-ivory sm:text-6xl">{category.name}</h1>
      <p className="serif-note mt-3 text-2xl text-gold">{category.subtitle}</p>
      <p className="mt-4 max-w-2xl text-ivory/75">{category.intro}</p>
      <div className="mt-10">
        <ShopBrowser products={products} />
      </div>
    </div>
  );
}
