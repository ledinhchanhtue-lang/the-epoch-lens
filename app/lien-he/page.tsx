import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/ContactForm";
import { Eyebrow } from "@/components/ui/Button";
import { getSite } from "@/lib/content";

export const metadata: Metadata = {
  title: "Liên hệ",
  description: "Hỏi về sản phẩm, đặt làm riêng một khoảnh khắc của bạn, hoặc hợp tác cùng The Epoch Lens.",
};

export default function ContactPage() {
  const { contact } = getSite();
  const row = "flex justify-between gap-4 border-b border-line py-4 text-sm";
  return (
    <div className="page pt-14">
      <Eyebrow>Liên hệ</Eyebrow>
      <h1 className="display mt-3 text-5xl text-ivory sm:text-6xl">Kể cho chúng tôi nghe</h1>
      <p className="mt-4 max-w-2xl text-ivory/75">
        Muốn đặt làm riêng một khoảnh khắc, hỏi về một mô hình, hay chỉ muốn nghe thêm câu chuyện phía sau? Để lại lời
        nhắn — hoặc nhắn thẳng qua Zalo cho nhanh.
      </p>
      <div className="mt-12 grid gap-14 lg:grid-cols-[1.4fr_1fr]">
        <ContactForm />
        <aside className="h-fit border border-line bg-surface/40 p-6">
          <p className="placard text-gold">Kênh liên hệ</p>
          <div className="mt-3">
            <a href={contact.zalo} className={`${row} hover:text-gold`}>
              <span className="text-muted">Zalo</span> <span>Nhắn ngay →</span>
            </a>
            <a href={contact.messenger} className={`${row} hover:text-gold`}>
              <span className="text-muted">Messenger</span> <span>Nhắn ngay →</span>
            </a>
            <a href={`tel:${contact.hotline.replace(/\s/g, "")}`} className={`${row} hover:text-gold`}>
              <span className="text-muted">Hotline</span> <span>{contact.hotline}</span>
            </a>
            <a href={`mailto:${contact.email}`} className={`${row} hover:text-gold`}>
              <span className="text-muted">Email</span> <span>{contact.email}</span>
            </a>
            <p className={`${row} border-b-0`}>
              <span className="text-muted">Phản hồi</span> <span>{contact.responseHours}</span>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
