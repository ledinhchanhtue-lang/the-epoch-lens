import type { ReactNode } from "react";
import { Eyebrow } from "@/components/ui/Button";
import { Crescent, StarGlyph } from "@/components/ui/icons";
import { HangingLantern } from "./Lantern";

const SPARKS = [
  { x: "18%", y: "30%", s: 8, d: "0s", c: "text-gold" },
  { x: "30%", y: "16%", s: 6, d: "1.4s", c: "text-rose" },
  { x: "70%", y: "20%", s: 7, d: "0.7s", c: "text-teal" },
  { x: "82%", y: "36%", s: 6, d: "2.2s", c: "text-gold" },
  { x: "56%", y: "12%", s: 5, d: "3s", c: "text-violet" },
];

/**
 * Đầu trang kiểu "trang mở đầu sách truyện": khung vòm cửa cung điện, lưới hoa văn sao,
 * đèn lồng treo đung đưa, trăng lưỡi liềm và sao lấp lánh. Dùng cho mọi trang con.
 */
export function PageHead({
  eyebrow,
  title,
  subtitle,
  intro,
  children,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  /** dòng phụ chữ nghiêng màu vàng dưới tiêu đề */
  subtitle?: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="relative">
      <div className="arch-wide relative overflow-hidden border border-gold/35 bg-[radial-gradient(ellipse_80%_70%_at_50%_0%,var(--color-violet-soft),transparent_70%)] bg-surface/60 px-5 pb-12 pt-24 text-center shadow-[0_0_60px_-25px_var(--color-violet)] sm:px-12 sm:pb-14 sm:pt-28">
        <div
          aria-hidden
          className="pattern-lattice pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_75%_85%_at_50%_0%,black,transparent_80%)]"
        />
        <Crescent className="pointer-events-none absolute left-1/2 top-5 w-8 -translate-x-1/2 text-gold-bright drop-shadow-[0_0_18px_rgb(243_213_142/0.6)] sm:top-6 sm:w-10" />
        {SPARKS.map((s, i) => (
          <StarGlyph
            key={i}
            size={s.s}
            className={`pointer-events-none absolute animate-twinkle ${s.c}`}
            style={{ left: s.x, top: s.y, animationDelay: s.d }}
          />
        ))}
        <HangingLantern color="rose" className="absolute left-[5%] top-0 sm:left-[9%]" stringClass="h-4 sm:h-12" lanternClass="w-7 sm:w-12" />
        <HangingLantern color="teal" className="absolute right-[5%] top-0 sm:right-[9%]" stringClass="h-7 sm:h-20" lanternClass="w-6 sm:w-10" delay="-2.2s" />
        <HangingLantern color="gold" className="absolute right-[20%] top-0 hidden lg:flex" stringClass="h-6" lanternClass="w-7" delay="-1s" />

        <div className="relative mx-auto max-w-3xl">
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h1 className="display mt-3 text-[2.6rem] text-ivory sm:text-6xl">{title}</h1>
          {subtitle && <p className="serif-note mt-3 text-2xl text-gold">{subtitle}</p>}
          {intro && <p className="mx-auto mt-4 max-w-2xl text-ivory/75">{intro}</p>}
          {children}
        </div>
      </div>
    </header>
  );
}
