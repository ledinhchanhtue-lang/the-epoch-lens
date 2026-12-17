import type { CSSProperties } from "react";

/** Màu đèn lồng — lấy từ bảng màu theme (đổi theo Đêm / Ngày) */
export type LanternColor = "gold" | "rose" | "teal" | "violet";

const FILL: Record<LanternColor, string> = {
  gold: "var(--color-gold-bright)",
  rose: "var(--color-rose)",
  teal: "var(--color-teal)",
  violet: "var(--color-violet)",
};

/** Đèn lồng kiểu cung điện: chóp củ hành, thân có ô cửa vòm sáng, tua rua bên dưới */
export function Lantern({
  color = "gold",
  className = "",
  style,
}: {
  color?: LanternColor;
  className?: string;
  style?: CSSProperties;
}) {
  const c = FILL[color];
  return (
    <svg
      viewBox="0 0 40 74"
      aria-hidden
      className={className}
      style={{ filter: `drop-shadow(0 0 10px color-mix(in srgb, ${c} 70%, transparent))`, ...style }}
    >
      <circle cx="20" cy="3.5" r="2.6" fill="none" stroke={c} strokeWidth="1.4" />
      <path d="M12 16Q12 10 20 6Q28 10 28 16Z" fill={c} />
      <rect x="10" y="15.5" width="20" height="3.2" rx="1" fill={c} />
      <path d="M11 19Q3.5 35 11.5 51H28.5Q36.5 35 29 19Z" fill={c} />
      {/* ô cửa vòm phát sáng */}
      <path d="M15.2 47V31Q20 23.5 24.8 31V47Z" fill="#fff6d8" opacity="0.92" />
      <path d="M9.8 33Q10.4 40 12.6 46" stroke="#fff6d8" strokeOpacity="0.55" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <path d="M30.2 33Q29.6 40 27.4 46" stroke="#fff6d8" strokeOpacity="0.55" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <rect x="11.5" y="50.5" width="17" height="3.2" rx="1" fill={c} />
      <path d="M15.5 53.7H24.5L20 61Z" fill={c} />
      <path d="M20 61V69" stroke={c} strokeWidth="1.3" />
      <circle cx="20" cy="70.5" r="2.2" fill={c} />
    </svg>
  );
}

/** Đèn lồng treo trên sợi dây, đung đưa nhẹ (tắt khi người dùng chọn giảm chuyển động) */
export function HangingLantern({
  color = "gold",
  className = "",
  stringClass = "h-10",
  lanternClass = "w-8",
  delay = "0s",
}: {
  color?: LanternColor;
  className?: string;
  /** chiều dài dây (class chiều cao Tailwind) */
  stringClass?: string;
  /** cỡ đèn (class chiều rộng Tailwind) */
  lanternClass?: string;
  delay?: string;
}) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none flex origin-top animate-swing flex-col items-center ${className}`}
      style={{ animationDelay: delay }}
    >
      <span className={`w-px bg-gold/60 ${stringClass}`} />
      <Lantern color={color} className={lanternClass} />
    </div>
  );
}
