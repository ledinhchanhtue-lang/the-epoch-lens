import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { PalaceSkyline } from "@/components/decor/PalaceSkyline";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { getCategories, getSettings, getText, POLICY_SLUGS } from "@/lib/content";
import type { Lang } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";

export function SiteFooter({ lang }: { lang: Lang }) {
  const s = getSettings();
  const text = getText(lang);
  const { t, href } = getI18n(lang);
  const categories = getCategories(lang);
  const linkCls = "text-ivory/70 transition-colors hover:text-gold";
  return (
    <footer className="relative mt-48 bg-ground sm:mt-64">
      <PalaceSkyline />
      <div className="page pb-28 pt-12 sm:pb-16">
        <p className="display max-w-3xl text-3xl text-ivory sm:text-4xl">
          {text.footer.thesis}{" "}
          <span className="serif-note normal-case tracking-normal text-gold">{text.footer.thesisAccent}</span>
        </p>

        <div className="mt-14 grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1.6fr] lg:gap-x-8">
          <div className="space-y-4">
            <Logo brandName={s.brandName} concept={s.concept} logo={s.logo} logoOnLight={s.logoOnLight} logoShowName={s.logoShowName} />
            <p className="text-sm text-muted">{text.footer.blurb}</p>
          </div>
          <nav aria-label={t.footer.shop} className="text-sm">
            <p className="placard mb-4 text-muted">{t.footer.shop}</p>
            <ul className="space-y-2.5">
              <li>
                <Link href={href("/cua-hang")} className={linkCls}>
                  {t.footer.allProducts}
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={href(`/cua-hang/${c.slug}`)} className={linkCls}>
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={t.footer.info} className="text-sm">
            <p className="placard mb-4 text-muted">{t.footer.info}</p>
            <ul className="space-y-2.5">
              {(
                [
                  ["/cau-chuyen", t.nav.stories],
                  ["/ve-chung-toi", t.nav.about],
                  ["/lien-he", t.nav.contact],
                ] as const
              ).map(([p, label]) => (
                <li key={p}>
                  <Link href={href(p)} className={linkCls}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={t.footer.policies} className="text-sm">
            <p className="placard mb-4 text-muted">{t.footer.policies}</p>
            <ul className="space-y-2.5">
              {POLICY_SLUGS.map((slug) => (
                <li key={slug}>
                  <Link href={href(`/chinh-sach/${slug}`)} className={linkCls}>
                    {text.policies[slug].menuLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="placard mb-4 text-muted">{text.footer.newsletterTitle}</p>
            <p className="mb-4 text-sm text-ivory/70">{text.footer.newsletterBlurb}</p>
            <NewsletterForm />
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:pr-20">
          <p>
            © 2026 {s.brandName} · {s.concept} · {s.contact.hotline} · {s.contact.email}
          </p>
          <ul className="flex gap-6 uppercase tracking-[0.16em]">
            {(
              [
                ["Facebook", s.social.facebook],
                ["TikTok", s.social.tiktok],
                ["Instagram", s.social.instagram],
                ["Zalo", s.contact.zalo],
              ] as const
            ).map(([label, url]) => (
              <li key={label}>
                <a href={url} className={linkCls}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
