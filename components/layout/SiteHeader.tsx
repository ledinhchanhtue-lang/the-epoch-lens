"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { CartIcon, CloseIcon, MenuIcon, SearchIcon } from "@/components/ui/icons";
import { useCartCount } from "@/lib/cart";
import { NAV } from "@/lib/format";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/cua-hang" && pathname.startsWith("/san-pham")) return true;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader({ hotline, email }: { hotline: string; email: string }) {
  const pathname = usePathname();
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
      <div className="page flex h-16 items-center justify-between gap-6 lg:h-[4.5rem]">
        <Link href="/" aria-label="The Epoch Lens — về trang chủ" className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className="relative py-2 text-[0.78rem] font-medium uppercase tracking-[0.16em] text-ivory/70 transition-colors duration-300 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-500 hover:text-ivory hover:after:scale-x-100 aria-[current=page]:text-gold aria-[current=page]:after:scale-x-100"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center">
          <Link
            href="/tim-kiem"
            aria-label="Tìm kiếm"
            className="grid size-11 place-items-center text-ivory/80 transition-colors hover:text-gold"
          >
            <SearchIcon />
          </Link>
          <Link
            href="/gio-hang"
            aria-label={`Giỏ hàng, ${count} sản phẩm`}
            className="relative grid size-11 place-items-center text-ivory/80 transition-colors hover:text-gold"
          >
            <CartIcon />
            {count > 0 && (
              <span className="absolute right-1 top-1.5 grid min-w-4.5 place-items-center rounded-full bg-gold px-1 text-[0.65rem] font-bold leading-4.5 text-canvas">
                {count}
              </span>
            )}
          </Link>
          <button
            type="button"
            aria-label="Mở menu"
            aria-haspopup="dialog"
            onClick={() => menuRef.current?.showModal()}
            className="grid size-11 place-items-center text-ivory/80 transition-colors hover:text-gold lg:hidden"
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      <dialog
        ref={menuRef}
        aria-label="Menu"
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-canvas p-0 text-ivory backdrop:bg-black/70"
      >
        <div className="page flex h-full flex-col py-4">
          <div className="flex h-12 items-center justify-between">
            <Logo size={34} />
            <button
              type="button"
              aria-label="Đóng menu"
              onClick={closeMenu}
              className="grid size-11 place-items-center text-ivory/80 hover:text-gold"
            >
              <CloseIcon />
            </button>
          </div>
          <nav aria-label="Điều hướng chính" className="mt-12 flex-1">
            <ul className="space-y-2">
              {NAV.map((item, i) => (
                <li key={item.href} className="animate-rise" style={{ animationDelay: `${80 + i * 60}ms` }}>
                  <Link
                    href={item.href}
                    onClick={closeMenu}
                    aria-current={isActive(pathname, item.href) ? "page" : undefined}
                    className="display block py-2 text-4xl text-ivory/85 transition-colors hover:text-gold aria-[current=page]:text-gold"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="border-t border-line pt-6 text-sm text-muted">
            <p className="serif-note text-lg text-gold">Câu chuyện trong lòng bàn tay.</p>
            <p className="mt-2">
              {hotline} · {email}
            </p>
          </div>
        </div>
      </dialog>
    </header>
  );
}
