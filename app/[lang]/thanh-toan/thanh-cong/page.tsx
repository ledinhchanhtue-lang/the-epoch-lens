import type { Metadata } from "next";
import { OrderSuccess } from "@/components/cart/OrderSuccess";
import { getSettings, getText } from "@/lib/content";
import { getI18n, langOf } from "@/lib/i18n/server";

type Props = PageProps<"/[lang]/thanh-toan/thanh-cong">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getI18n(await langOf(params)).t.meta.successTitle, robots: { index: false } };
}

export default async function SuccessPage({ params }: Props) {
  const lang = await langOf(params);
  const head = getText(lang).orderSuccess;
  return (
    <div className="page pt-10">
      <OrderSuccess zaloHref={getSettings().contact.zalo} eyebrow={head.eyebrow} title={head.title} />
    </div>
  );
}
