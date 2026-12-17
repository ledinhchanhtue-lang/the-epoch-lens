"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";

/** Bản thay thế ticker khi người dùng bật "giảm chuyển động": 1 câu đứng yên, 6 giây đổi câu. */
export function TickerFader({ quotes }: { quotes: { text: string; slug?: string }[] }) {
  const { href } = useI18n();
  const [index, setIndex] = useState(0);
  const paused = useRef(false);

  useEffect(() => {
    if (quotes.length < 2 || !window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (!paused.current) setIndex((i) => (i + 1) % quotes.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, [quotes.length]);

  const q = quotes[index];
  const cls = "serif-note text-[1.02rem] text-ivory/80 hover:text-gold";
  return (
    <div
      className="hidden min-h-11 items-center justify-center px-4 py-2.5 text-center motion-reduce:flex"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
    >
      {q.slug ? (
        <Link key={index} href={href(`/san-pham/${q.slug}`)} className={cls}>
          “{q.text}”
        </Link>
      ) : (
        <span key={index} className={cls}>
          “{q.text}”
        </span>
      )}
    </div>
  );
}
