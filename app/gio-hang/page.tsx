import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";
import { Eyebrow } from "@/components/ui/Button";
import { getCardProducts, getSite } from "@/lib/content";

export const metadata: Metadata = { title: "Giỏ hàng", robots: { index: false } };

export default function CartPage() {
  const site = getSite();
  return (
    <div className="page pt-14">
      <Eyebrow>Giỏ hàng</Eyebrow>
      <h1 className="display mt-3 text-5xl text-ivory">Những câu chuyện bạn đã chọn</h1>
      <div className="mt-10">
        <CartView products={getCardProducts()} shipping={{ fee: site.shippingFee, freeFrom: site.freeShippingFrom }} />
      </div>
    </div>
  );
}
