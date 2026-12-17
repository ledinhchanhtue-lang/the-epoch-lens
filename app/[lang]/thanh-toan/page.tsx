import type { Metadata } from "next";
import { CheckoutForm } from "@/components/cart/CheckoutForm";
import { Eyebrow } from "@/components/ui/Button";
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
    <div className="page pt-14">
      <Eyebrow>{head.eyebrow}</Eyebrow>
      <h1 className="display mt-3 text-5xl text-ivory">{head.title}</h1>
      {head.intro && <p className="mt-4 max-w-2xl text-ivory/75">{head.intro}</p>}
      <div className="mt-10">
        <CheckoutForm products={getCardProducts(lang)} shipping={{ fee: s.shippingFee, freeFrom: s.freeShippingFrom }} />
      </div>
    </div>
  );
}
