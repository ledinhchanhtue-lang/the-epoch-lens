import type { Metadata } from "next";
import { PageHead } from "@/components/decor/PageHead";
import { CheckoutForm } from "@/components/cart/CheckoutForm";
import { getCardProducts, getSettings, getText } from "@/lib/content";
import { langOf } from "@/lib/i18n/server";

type Props = PageProps<"/[lang]/thanh-toan">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getText(await langOf(params)).checkout.eyebrow, robots: { index: false } };
}

export default async function CheckoutPage({ params }: Props) {
  const lang = await langOf(params);
  const head = getText(lang).checkout;
  const s = getSettings();
  return (
    <div className="page pt-8">
      <PageHead eyebrow={head.eyebrow} title={head.title} intro={head.intro} />
      <div className="mt-10">
        <CheckoutForm products={getCardProducts(lang)} shipping={{ fee: s.shippingFee, freeFrom: s.freeShippingFrom }} />
      </div>
    </div>
  );
}
