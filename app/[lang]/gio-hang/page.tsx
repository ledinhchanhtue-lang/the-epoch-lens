import type { Metadata } from "next";
import { PageHead } from "@/components/decor/PageHead";
import { CartView } from "@/components/cart/CartView";
import { getCardProducts, getSettings, getText } from "@/lib/content";
import { langOf } from "@/lib/i18n/server";

type Props = PageProps<"/[lang]/gio-hang">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getText(await langOf(params)).cart.eyebrow, robots: { index: false } };
}

export default async function CartPage({ params }: Props) {
  const lang = await langOf(params);
  const head = getText(lang).cart;
  const s = getSettings();
  return (
    <div className="page pt-8">
      <PageHead eyebrow={head.eyebrow} title={head.title} intro={head.intro} />
      <div className="mt-10">
        <CartView products={getCardProducts(lang)} shipping={{ fee: s.shippingFee, freeFrom: s.freeShippingFrom }} />
      </div>
    </div>
  );
}
