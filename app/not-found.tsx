import { ButtonLink, Eyebrow } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="page flex min-h-[60vh] flex-col items-start justify-center py-24">
      <Eyebrow>Lỗi 404</Eyebrow>
      <h1 className="display mt-4 max-w-2xl text-5xl text-ivory sm:text-6xl">Câu chuyện này chưa được kể</h1>
      <p className="mt-5 max-w-xl text-ivory/75">
        Trang bạn tìm không có ở đây, hoặc đã đổi địa chỉ. Bạn có thể quay về trang chủ hoặc xem các sản phẩm đang có.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/" variant="solid">
          Về trang chủ
        </ButtonLink>
        <ButtonLink href="/cua-hang">Xem cửa hàng</ButtonLink>
      </div>
    </section>
  );
}
