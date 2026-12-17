import type { Metadata } from "next";
import { ButtonLink, Eyebrow } from "@/components/ui/Button";
import { Crescent, StarGlyph } from "@/components/ui/icons";
import { Media } from "@/components/ui/Media";

export const metadata: Metadata = {
  title: "Về chúng tôi",
  description: "Vì sao chúng tôi làm đồ tí hon, và triết lý biến vật vô tri thành nguồn cảm hứng.",
};

const CHAPTERS = [
  {
    eyebrow: "Tại sao lại là đồ tí hon?",
    title: "Thu nhỏ để nhìn rõ hơn",
    body: "Khi một khoảnh khắc được thu lại vừa lòng bàn tay, người ta buộc phải cúi xuống, nhìn gần, và chậm lại. Đồ tí hon không làm thế giới nhỏ đi — nó khiến ta chú ý tới những điều vốn bị bỏ qua: một vệt bùn, một ô cửa sáng đèn, một người đứng lại trên sân ga.",
    img: "/media/placeholder/cover-ve-chung-toi-tai-sao.svg",
    alt: "Bàn tay nâng một ngôi nhà tí hon có cửa sổ sáng đèn",
  },
  {
    eyebrow: "Tầm nhìn",
    title: "Vật vô tri, câu chuyện có hồn",
    body: "Chúng tôi tin mọi món đồ đều có thể trở thành nguồn cảm hứng nếu nó mang theo một câu chuyện thật. Vì vậy mỗi sản phẩm đều đi kèm Lời tự sự của Người Kể Chuyện — để bạn không chỉ sở hữu một mô hình, mà còn giữ lại một khoảnh khắc.",
    img: "/media/placeholder/cover-ve-chung-toi-tam-nhin.svg",
    alt: "Diorama nhỏ đặt trên giá sách cạnh những cuốn sách cũ",
  },
  {
    eyebrow: "Người làm",
    title: "Một xưởng nhỏ, những đôi tay kiên nhẫn",
    body: "Mỗi món đồ đi qua tay người làm từ khâu chọn vật liệu đến lớp sơn cuối cùng. Có món mất ba ngày, có món mất ba tháng. Chúng tôi không vội — vì một câu chuyện kể vội thì không ai nhớ.",
    img: "/media/placeholder/cover-ve-chung-toi-xuong.svg",
    alt: "Bàn làm việc của nghệ nhân với cọ, kẹp và mô hình đang sơn dở",
  },
];

export default function AboutPage() {
  return (
    <div>
      <section className="page relative pt-20 text-center">
        <Crescent className="mx-auto w-12 text-gold-bright drop-shadow-[0_0_20px_rgb(243_213_142/0.6)]" />
        <Eyebrow className="mt-8">Về chúng tôi</Eyebrow>
        <h1 className="display mx-auto mt-5 max-w-4xl text-5xl text-ivory sm:text-7xl">
          Chúng tôi không bán nhựa hay gỗ
        </h1>
        <p className="serif-note mx-auto mt-6 max-w-2xl text-3xl text-gold">
          Chúng tôi bán câu chuyện trong lòng bàn tay.
        </p>
        <p className="mx-auto mt-8 max-w-2xl text-ivory/75">
          The Epoch Lens — Tí Hon Kể Chuyện — bắt đầu từ một ý nghĩ đơn giản: nàng Scheherazade giữ được mạng sống và trái
          tim nhà vua chỉ bằng những câu chuyện kể mỗi đêm. Nếu câu chuyện có sức mạnh như vậy, nó xứng đáng có một hình
          hài để cầm trong tay.
        </p>
      </section>

      {CHAPTERS.map((c, i) => (
        <section key={c.title} className="page mt-28 animate-rise">
          <div className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
            <Media media={{ type: "image", src: c.img, alt: c.alt }} ratio="aspect-[4/3]" className="arch border border-gold/30" sizes="(min-width: 1024px) 50vw, 100vw" />
            <div>
              <Eyebrow>{c.eyebrow}</Eyebrow>
              <h2 className="display mt-3 text-4xl text-ivory">{c.title}</h2>
              <p className="mt-5 text-lg text-ivory/80">{c.body}</p>
            </div>
          </div>
        </section>
      ))}

      <section className="page mt-28">
        <div className="pattern-stars border border-line bg-surface/40 px-6 py-16 text-center sm:px-12">
          <StarGlyph size={16} className="mx-auto text-gold" />
          <h2 className="display mt-6 text-4xl text-ivory">Câu chuyện tiếp theo là của bạn</h2>
          <p className="mx-auto mt-4 max-w-xl text-ivory/75">
            Ghé cửa hàng để chọn một câu chuyện đã kể sẵn — hoặc nhắn cho chúng tôi để đặt làm riêng một khoảnh khắc của
            bạn.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/cua-hang" variant="solid">
              Vào cửa hàng
            </ButtonLink>
            <ButtonLink href="/lien-he">Đặt làm riêng</ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
