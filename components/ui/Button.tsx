import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "outline" | "solid" | "ghost";

const VARIANTS: Record<Variant, string> = {
  outline: "border border-gold text-gold hover:bg-gold hover:text-canvas",
  solid: "border border-gold bg-gold text-canvas hover:bg-gold-bright hover:border-gold-bright",
  ghost: "border border-line text-ivory/85 hover:border-gold hover:text-gold",
};

export function buttonClass(variant: Variant = "outline", extra = "") {
  return `inline-flex min-h-11 items-center justify-center gap-2 px-6 py-2.5 text-[0.78rem] font-semibold uppercase tracking-[0.14em] transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-45 ${VARIANTS[variant]} ${extra}`;
}

export function ButtonLink({
  variant = "outline",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link {...props} className={buttonClass(variant, className)} />;
}

/** Nhãn nhỏ kiểu bảng chú thích bảo tàng, đặt trên tiêu đề section */
export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`placard text-gold ${className}`}>{children}</p>;
}
