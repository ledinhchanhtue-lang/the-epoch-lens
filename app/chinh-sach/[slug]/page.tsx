import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Eyebrow } from "@/components/ui/Button";
import { StoryBody } from "@/components/ui/StoryBody";
import { getSite } from "@/lib/content";
import { formatVnd } from "@/lib/format";

/** Nội dung tạm — chủ shop cần duyệt/sửa trước khi bán thật (Backlog C-xx). */
function policies(): Record<string, { title: string; body: string }> {
  const site = getSite();
  return {
    "van-chuyen": {
      title: "Chính sách vận chuyển",
      body: `Chúng tôi giao hàng toàn quốc qua đơn vị vận chuyển uy tín. Phí giao hàng đồng giá **${formatVnd(site.shippingFee)}**${site.freeShippingFrom ? `, miễn phí cho đơn từ **${formatVnd(site.freeShippingFrom)}**` : ""}.

## Thời gian giao
Hàng sẵn: 2–5 ngày làm việc tuỳ khu vực. Hàng đặt trước: theo tháng dự kiến ghi trên trang sản phẩm.

## Đóng gói
Mỗi món đồ được cố định trong hộp nhiều lớp, có mút định hình. Diorama lớn được đóng thùng gỗ riêng.

> Bạn nên quay video lúc mở hộp để thuận tiện xử lý nếu hàng bị va đập trong quá trình vận chuyển.`,
    },
    "doi-tra": {
      title: "Chính sách đổi trả",
      body: `Chúng tôi nhận đổi trả trong **7 ngày** kể từ khi bạn nhận hàng nếu sản phẩm bị lỗi do sản xuất hoặc hư hại khi vận chuyển.

## Điều kiện
Sản phẩm còn nguyên hộp, có video mở hộp. Sản phẩm tuỳ biến theo yêu cầu (khắc tên, bài hát riêng…) chỉ đổi khi lỗi từ phía chúng tôi.

## Cách thực hiện
Nhắn Zalo hoặc gọi hotline **${site.contact.hotline}** kèm mã đơn và hình ảnh/video. Chúng tôi phản hồi trong 24 giờ.`,
    },
    "dat-truoc": {
      title: "Chính sách đặt trước",
      body: `Một số mô hình được chế tác theo đợt nhỏ. Khi đặt trước, bạn giữ một suất trong đợt đó.

## Đặt cọc
Đơn đặt trước cần cọc theo tỷ lệ ghi trên trang sản phẩm (thường **50%**) qua chuyển khoản. Phần còn lại thanh toán khi hàng sẵn sàng giao.

## Thay đổi lịch
Nếu đợt chế tác chậm hơn **30 ngày** so với dự kiến, bạn có thể huỷ và được hoàn **100% tiền cọc**.

## Huỷ đơn
Bạn có thể huỷ trong 7 ngày sau khi đặt cọc và nhận lại toàn bộ tiền cọc. Sau thời gian này, tiền cọc được giữ lại để bù chi phí vật liệu đã chuẩn bị.`,
    },
    "bao-mat": {
      title: "Chính sách bảo mật",
      body: `Chúng tôi chỉ thu thập thông tin cần để giao hàng và liên hệ với bạn: họ tên, số điện thoại, địa chỉ, email (nếu có).

## Sử dụng thông tin
Thông tin chỉ dùng để xử lý đơn, giao hàng và chăm sóc sau bán. Chúng tôi không bán hay chia sẻ cho bên thứ ba ngoài đơn vị vận chuyển.

## Liên hệ
Muốn xem hoặc xoá thông tin của bạn, gửi email tới **${site.contact.email}**.`,
    },
  };
}

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(policies()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/chinh-sach/[slug]">): Promise<Metadata> {
  const p = policies()[(await params).slug];
  return p ? { title: p.title } : {};
}

export default async function PolicyPage({ params }: PageProps<"/chinh-sach/[slug]">) {
  const p = policies()[(await params).slug];
  if (!p) notFound();
  return (
    <div className="page pt-14">
      <div className="mx-auto max-w-[65ch]">
        <Eyebrow>Chính sách</Eyebrow>
        <h1 className="display mt-3 text-5xl text-ivory">{p.title}</h1>
        <p className="mt-4 border border-gold/40 bg-gold-soft px-3 py-2 text-xs text-ivory/85">
          Nội dung tạm — chủ shop cần rà soát trước khi bán chính thức.
        </p>
      </div>
      <StoryBody body={p.body} className="mx-auto mt-10" />
    </div>
  );
}
