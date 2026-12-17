"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

type Entry = { path: string; name: string };

const edit = (p: string) => `/admin/edit/${p}`;

export function AdminNav({ products, stories }: { products: Entry[]; stories: Entry[] }) {
  const here = usePathname();
  // Trên điện thoại menu gập lại; tự đóng khi chuyển trang
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(here);
  if (seen !== here) {
    setSeen(here);
    setOpen(false);
  }
  const item = (href: string, label: string, sub = false) => {
    const active = here === href || (sub && here === href.replace("/content/", "/content/en/"));
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={`block truncate border-l-2 px-5 py-1.5 text-sm transition-colors ${
          active
            ? "border-violet bg-violet-soft font-medium text-ivory"
            : "border-transparent text-ivory/75 hover:bg-surface hover:text-ivory"
        } ${sub ? "pl-8" : ""}`}
      >
        {label}
      </Link>
    );
  };
  const pair = (label: string, vi: string, en: string) => (
    <div key={vi} className="flex items-center">
      <div className="min-w-0 flex-1">{item(edit(vi), label)}</div>
      <Link
        href={edit(en)}
        aria-current={here === edit(en) ? "page" : undefined}
        className={`mr-4 shrink-0 border px-1.5 text-[0.65rem] font-semibold ${here === edit(en) ? "border-violet bg-violet text-white" : "border-line text-muted hover:border-violet hover:text-violet"}`}
        title={`${label} — bản tiếng Anh`}
      >
        EN
      </Link>
    </div>
  );
  const heading = (t: string) => <p className="placard mb-1 mt-5 px-5 text-muted">{t}</p>;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="admin-nav"
        className="flex w-full items-center justify-between border-t border-line px-5 py-3 text-sm font-medium lg:hidden"
      >
        Các mục cần sửa
        <span aria-hidden className={`transition-transform ${open ? "rotate-180" : ""}`}>
          ▾
        </span>
      </button>
      <nav
        id="admin-nav"
        aria-label="Mục quản trị"
        className={`pb-8 ${open ? "block" : "hidden"} lg:block`}
      >
        {item("/admin", "Tổng quan")}
        {heading("Chung")}
        {item(edit("content/settings.json"), "Cài đặt shop")}
        {pair("Câu chữ các trang", "content/text/vi.json", "content/text/en.json")}
        {pair("Nhãn nút & thông báo", "content/ui/vi.json", "content/ui/en.json")}
        {pair("Dòng sản phẩm", "content/categories.json", "content/en/categories.json")}
        {item(edit("content/reviews.json"), "Đánh giá của khách")}

        {heading("Sản phẩm")}
        {products.map((p) => item(edit(p.path), p.name, true))}
        <Link
          href="/admin/new?type=product"
          className="block px-8 py-1.5 text-sm font-medium text-violet hover:underline"
        >
          + Thêm sản phẩm
        </Link>

        {heading("Câu chuyện")}
        {stories.map((s) => item(edit(s.path), s.name, true))}
        <Link
          href="/admin/new?type=story"
          className="block px-8 py-1.5 text-sm font-medium text-violet hover:underline"
        >
          + Thêm câu chuyện
        </Link>

        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="mt-6 block px-5 text-sm text-muted hover:text-ivory"
        >
          Xem trang web ↗
        </a>
      </nav>
    </>
  );
}
