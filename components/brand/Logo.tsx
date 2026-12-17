/** Logo: ngôi sao 8 cánh (hai hình vuông lồng nhau) trong khung vuông viền vàng + tên thương hiệu */
export function Logo({
  size = 40,
  brandName = "The Epoch Lens",
  concept = "Tí Hon Kể Chuyện",
}: {
  size?: number;
  brandName?: string;
  concept?: string;
}) {
  return (
    <span className="flex items-center gap-3">
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden className="shrink-0 text-gold">
        <rect x="0.75" y="0.75" width="38.5" height="38.5" fill="none" stroke="currentColor" strokeWidth="1.25" />
        <g fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round">
          <rect x="12" y="12" width="16" height="16" />
          <rect x="12" y="12" width="16" height="16" transform="rotate(45 20 20)" />
        </g>
        <circle cx="20" cy="20" r="2.2" fill="currentColor" />
      </svg>
      <span className="flex flex-col whitespace-nowrap leading-none">
        <span className="font-serif text-[1.3rem] font-semibold tracking-wide text-ivory">{brandName}</span>
        <span className="placard mt-1 text-[0.56rem]! tracking-[0.24em]! text-gold/80">{concept}</span>
      </span>
    </span>
  );
}
