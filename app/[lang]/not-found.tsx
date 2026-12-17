"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import { ButtonLink, Eyebrow } from "@/components/ui/Button";

/** Trang 404 — câu chữ nằm trong nhãn giao diện để không cần đọc file ở đây */
export default function NotFound() {
  const { t, href } = useI18n();
  return (
    <section className="page flex min-h-[60vh] flex-col items-start justify-center py-24">
      <Eyebrow>{t.notFound.eyebrow}</Eyebrow>
      <h1 className="display mt-4 max-w-2xl text-5xl text-ivory sm:text-6xl">{t.notFound.title}</h1>
      <p className="mt-5 max-w-xl text-ivory/75">{t.notFound.body}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href={href("/")} variant="solid">
          {t.notFound.home}
        </ButtonLink>
        <ButtonLink href={href("/cua-hang")}>{t.notFound.shop}</ButtonLink>
      </div>
    </section>
  );
}
