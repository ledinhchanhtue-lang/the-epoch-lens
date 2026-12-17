import type { Metadata } from "next";
import { CheckoutForm } from "@/components/cart/CheckoutForm";
import { Eyebrow } from "@/components/ui/Button";
import { getCardProducts, getSite } from "@/lib/content";

export const metadata: Metadata = { title: "Đặt hàng", robots: { index: false } };

export default function CheckoutPage() {
  const site = getSite();
  return (
    <div className="page pt-14">
      <Eyebrow>Đặt hàng</Eyebrow>
      <h1 className="display mt-3 text-5xl text-ivory">Gửi câu chuyện về nhà bạn</h1>
      <div className="mt-10">
        <CheckoutForm products={getCardProducts()} shipping={{ fee: site.shippingFee, freeFrom: site.freeShippingFrom }} />
      </div>
    </div>
  );
}
