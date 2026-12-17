import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Tổng quan" };

const CARDS = [
  { href: "/admin/edit/content/settings.json", title: "Cài đặt shop", body: "Tên shop, hotline, email, Zalo, Messenger, mạng xã hội, phí ship, mức miễn phí ship." },
  { href: "/admin/edit/content/text/vi.json", title: "Câu chữ các trang", body: "Tiêu đề trang chủ, dòng chữ chạy, chân trang, Về chúng tôi, 4 trang chính sách… (có bản tiếng Anh)." },
  { href: "/admin/new?type=product", title: "Thêm sản phẩm", body: "Tạo sản phẩm mới bằng cách sao chép một sản phẩm có sẵn rồi sửa." },
  { href: "/admin/edit/content/reviews.json", title: "Đánh giá của khách", body: "Thêm, sửa, ẩn đánh giá và ảnh khách gửi." },
  { href: "/admin/edit/content/categories.json", title: "Dòng sản phẩm", body: "Tên, mô tả và ảnh bìa của 3 dòng sản phẩm." },
  { href: "/admin/edit/content/ui/vi.json", title: "Nhãn nút & thông báo", body: "Chữ trên nút bấm, menu, thông báo lỗi của biểu mẫu." },
];

export default async function AdminHome() {
  await requireAdmin();
  return (
    <div className="max-w-4xl">
      <h1 className="display text-4xl">Tổng quan</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Mọi chữ, giá, ảnh trên web đều sửa được ở đây. Chọn mục ở thanh bên, sửa, rồi bấm <strong>Lưu</strong>. Trước khi lưu, hệ thống
        kiểm tra toàn bộ nội dung — nếu có ô sai, ô đó được tô đỏ kèm lời nhắc, và web không bị ảnh hưởng.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {CARDS.map((c) => (
          <Link key={c.href} href={c.href} className="block border border-line bg-white p-5 transition-colors hover:border-violet">
            <p className="font-semibold">{c.title}</p>
            <p className="mt-1 text-sm text-muted">{c.body}</p>
          </Link>
        ))}
      </div>
      <div className="mt-10 border border-line bg-white p-5 text-sm">
        <p className="font-semibold">Mẹo</p>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-muted">
          <li>Mỗi mục có nút <strong>EN</strong> để sửa bản tiếng Anh; dưới mỗi ô tiếng Anh có hiện câu tiếng Việt tương ứng để đối chiếu.</li>
          <li>Ảnh: bấm “Chọn ảnh” để lấy ảnh có sẵn hoặc tải ảnh mới (tối đa 4 MB, nên nén trước).</li>
          <li>Tắt ô “Dữ liệu mẫu” khi thay bằng sản phẩm thật — nhãn “Mẫu” sẽ biến mất.</li>
          <li>Sau khi lưu, đợi 1–2 phút rồi tải lại trang web để thấy thay đổi.</li>
        </ul>
      </div>
    </div>
  );
}
