import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { getCategories, getSite } from "@/lib/content";
import { POLICY_LINKS } from "@/lib/format";

export function SiteFooter() {
  const site = getSite();
  const categories = getCategories();
  const linkCls = "text-ivory/70 transition-colors hover:text-gold";
  return (
    <footer className="mt-32 border-t border-line bg-surface/30">
      <div className="page pb-28 pt-16 sm:pb-16">
        <p className="display max-w-3xl text-3xl text-ivory sm:text-4xl">
          Chúng tôi không bán nhựa hay gỗ.{" "}
          <span className="serif-note normal-case tracking-normal text-gold">
            Chúng tôi bán câu chuyện trong lòng bàn tay.
          </span>
        </p>

        <div className="mt-14 grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1.6fr] lg:gap-x-8">
          <div className="space-y-4">
            <Logo />
            <p className="text-sm text-muted">
              Mô hình tí hon, diorama và đồ fidget làm tay — mỗi món là một câu chuyện.
            </p>
          </div>
          <nav aria-label="Cửa hàng" className="text-sm">
            <p className="placard mb-4 text-muted">Cửa hàng</p>
            <ul className="space-y-2.5">
              <li>
                <Link href="/cua-hang" className={linkCls}>
                  Tất cả sản phẩm
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/cua-hang/${c.slug}`} className={linkCls}>
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Thông tin" className="text-sm">
            <p className="placard mb-4 text-muted">Thông tin</p>
            <ul className="space-y-2.5">
              <li>
                <Link href="/cau-chuyen" className={linkCls}>
                  Câu chuyện
                </Link>
              </li>
              <li>
                <Link href="/ve-chung-toi" className={linkCls}>
                  Về chúng tôi
                </Link>
              </li>
              <li>
                <Link href="/lien-he" className={linkCls}>
                  Liên hệ
                </Link>
              </li>
            </ul>
          </nav>
          <nav aria-label="Chính sách" className="text-sm">
            <p className="placard mb-4 text-muted">Chính sách</p>
            <ul className="space-y-2.5">
              {POLICY_LINKS.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className={linkCls}>
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="placard mb-4 text-muted">Story of the Month</p>
            <p className="mb-4 text-sm text-ivory/70">Mỗi tháng một câu chuyện mới, gửi thẳng vào hộp thư của bạn.</p>
            <NewsletterForm />
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:pr-20">
          <p>
            © 2026 {site.brandName} · {site.concept} · {site.contact.hotline} · {site.contact.email}
          </p>
          <ul className="flex gap-6 uppercase tracking-[0.16em]">
            <li>
              <a href={site.social.facebook} className={linkCls}>
                Facebook
              </a>
            </li>
            <li>
              <a href={site.social.tiktok} className={linkCls}>
                TikTok
              </a>
            </li>
            <li>
              <a href={site.social.instagram} className={linkCls}>
                Instagram
              </a>
            </li>
            <li>
              <a href={site.contact.zalo} className={linkCls}>
                Zalo
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
