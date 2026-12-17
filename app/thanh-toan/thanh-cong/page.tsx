import type { Metadata } from "next";
import { OrderSuccess } from "@/components/cart/OrderSuccess";
import { getSite } from "@/lib/content";

export const metadata: Metadata = { title: "Đặt hàng thành công", robots: { index: false } };

export default function SuccessPage() {
  return (
    <div className="page pt-10">
      <OrderSuccess zaloHref={getSite().contact.zalo} />
    </div>
  );
}
