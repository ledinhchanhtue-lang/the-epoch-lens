"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Logo, type LogoSettings } from "@/components/brand/Logo";
import { useI18n } from "@/components/i18n/I18nProvider";
import { CartIcon, CloseIcon, Crescent, MenuIcon, SearchIcon, SunIcon } from "@/components/ui/icons";
import { useCartCount } from "@/lib/cart";
import { NAV } from "@/lib/format";
import { LANG_LABEL, LOCALES, localePath, stripLocale } from "@/lib/i18n/config";
import { setTheme, useTheme } from "@/lib/theme";

function isActive(path: string, href: string) {
  if (href === "/") return path === "/";
  if (href === "/cua-hang" && path.startsWith("/san-pham")) return true;
  return path === href || path.startsWith(`${href}/`);
}

const iconBtn = "grid size-11 place-items-center text-ivory/80 transition-colors hover:text-gold";

/** Nút đổi giao diện: trăng = đang tối, mặt trời = đang sáng */
function ThemeToggle({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={next === "light" ? t.prefs.toLight : t.prefs.toDark}
      title={next === "light" ? t.prefs.toLight : t.prefs.toDark}
      className={`${iconBtn} ${className}`}
    >
      {theme === "dark" ? <Crescent className="w-[18px]" /> : <SunIcon />}
    </button>
  );
}

/** VI | EN — giữ nguyên trang đang xem */
function LangSwitch({ path, onNavigate, className = "" }: { path: string; onNavigate?: () => void; className?: string }) {
  const { lang, t } = useI18n();
  return (
    <div role="group" aria-label={t.prefs.language} className={`flex items-center text-[0.72rem] font-semibold tracking-[0.14em] ${className}`}>
      {LOCALES.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span aria-hidden className="text-line">|</span>}
          <Link
            href={localePath(l, path)}
            hrefLang={l}
            lang={l}
            onClick={onNavigate}
            aria-current={l === lang ? "true" : undefined}
            aria-label={LANG_LABEL[l].name}
            className="grid min-h-11 min-w-9 place-items-center text-ivory/60 transition-colors hover:text-gold aria-[current=true]:text-gold"
          >
            {LANG_LABEL[l].short}
          </Link>
        </span>
      ))}
    </div>
  );
}

export function SiteHeader({
  hotline,
  email,
  brandName,
  concept,
  tagline,
  logo,
}: {
  hotline: string;
  email: string;
  brandName: string;
  concept: string;
  tagline: string;
  logo: LogoSettings;
}) {
  const { t, fill, href } = useI18n();
  // Đường dẫn không kèm tiền tố ngôn ngữ — giống nhau ở server (/vi/…) và trình duyệt (/…)
  const path = stripLocale(usePathname());
  const count = useCartCount();
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Đóng menu nếu layout bị ẩn khi điều hướng
  useLayoutEffect(() => {
    const dialog = menuRef.current;
    return () => dialog?.close();
  }, []);

  const closeMenu = () => menuRef.current?.close();

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-[background-color,border-color] duration-500 ${
        scrolled ? "border-line bg-canvas/85 backdrop-blur-md" : "border-transparent bg-canvas/0"
      }`}
    >
      <div className="page flex h-16 items-center justify-between gap-4 lg:h-[4.5rem]">
        <Link href={href("/")} aria-label={t.a11y.homeLink} className="shrink-0">
          <Logo brandName={brandName} concept={concept} {...logo} />
        </Link>

        <nav aria-label={t.a11y.mainNav} className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={href(item.href)}
                  aria-current={isActive(path, item.href) ? "page" : undefined}
                  className="relative py-2 text-[0.78rem] font-medium uppercase tracking-[0.16em] text-ivory/70 transition-colors duration-300 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-500 hover:text-ivory hover:after:scale-x-100 aria-[current=page]:text-gold aria-[current=page]:after:scale-x-100"
                >
                  {t.nav[item.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center">
          <LangSwitch path={path} className="mr-1 hidden sm:flex" />
          <ThemeToggle className="hidden sm:grid" />
          <Link href={href("/tim-kiem")} aria-label={t.a11y.search} className={iconBtn}>
            <SearchIcon />
          </Link>
          <Link href={href("/gio-hang")} aria-label={fill(t.a11y.cart, { n: count })} className={`relative ${iconBtn}`}>
            <CartIcon />
            {count > 0 && (
              <span className="absolute right-1 top-1.5 grid min-w-4.5 place-items-center rounded-full bg-gold px-1 text-[0.65rem] font-bold leading-4.5 text-canvas">
                {count}
              </span>
            )}
          </Link>
          <button
            type="button"
            aria-label={t.a11y.openMenu}
            aria-haspopup="dialog"
            onClick={() => menuRef.current?.showModal()}
            className={`${iconBtn} lg:hidden`}
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      <dialog
        ref={menuRef}
        aria-label={t.a11y.menu}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-canvas p-0 text-ivory backdrop:bg-black/70"
      >
        <div className="page flex h-full flex-col py-4">
          <div className="flex h-12 items-center justify-between">
            <Logo size={34} brandName={brandName} concept={concept} {...logo} />
            <button type="button" aria-label={t.a11y.closeMenu} onClick={closeMenu} className={iconBtn}>
              <CloseIcon />
            </button>
          </div>
          <nav aria-label={t.a11y.mainNav} className="mt-12 flex-1">
            <ul className="space-y-2">
              {NAV.map((item, i) => (
                <li key={item.href} className="animate-rise" style={{ animationDelay: `${80 + i * 60}ms` }}>
                  <Link
                    href={href(item.href)}
                    onClick={closeMenu}
                    aria-current={isActive(path, item.href) ? "page" : undefined}
                    className="display block py-2 text-4xl text-ivory/85 transition-colors hover:text-gold aria-[current=page]:text-gold"
                  >
                    {t.nav[item.key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center justify-between border-y border-line py-2">
            <LangSwitch path={path} onNavigate={closeMenu} />
            <span className="flex items-center gap-1 text-xs text-muted">
              {t.prefs.theme}
              <ThemeToggle />
            </span>
          </div>
          <div className="pt-5 text-sm text-muted">
            <p className="serif-note text-lg text-gold">{tagline}</p>
            <p className="mt-2">
              {hotline} · {email}
            </p>
          </div>
        </div>
      </dialog>
    </header>
  );
}
