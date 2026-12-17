import type { Metadata } from "next";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import { Eyebrow } from "@/components/ui/Button";
import { getCardProducts, getCategories } from "@/lib/content";

export const metadata: Metadata = {
  title: "Cửa hàng",
  description: "Tất cả mô hình tí hon, diorama và đồ fidget — sẵn hàng và đặt trước.",
};

export default function ShopPage() {
  return (
    <div className="page pt-14">
      <Eyebrow>Cửa hàng</Eyebrow>
      <h1 className="display mt-3 text-5xl text-ivory sm:text-6xl">Nghìn lẻ một câu chuyện tí hon</h1>
      <p className="mt-4 max-w-2xl text-ivory/75">
        Mỗi món đồ ở đây bắt đầu từ một khoảnh khắc. Chọn một dòng, một mức giá — hoặc cứ đi dạo cho đến khi một câu
        chuyện giữ chân bạn lại.
      </p>
      <div className="mt-10">
        <ShopBrowser products={getCardProducts()} categories={getCategories().map((c) => ({ slug: c.slug, name: c.name }))} />
      </div>
    </div>
  );
}
