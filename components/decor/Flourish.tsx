import { StarGlyph } from "@/components/ui/icons";

/** Cây đèn thần nhỏ có khói lấp lánh — dấu chuyển chương giữa các phần, như trong sách truyện */
function MagicLamp({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" aria-hidden className={className}>
      {/* làn khói thần */}
      <path
        d="M41 14C43 9 39 7 41 3.5C42.5 1 46 1.5 46 4"
        fill="none"
        stroke="var(--color-violet)"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.8"
      />
      <path d="M50 2.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill="var(--color-rose)" />
      <path d="M36 5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" fill="var(--color-teal)" />
      {/* thân đèn */}
      <path
        d="M14 27C14 21 22 18 32 18C40 18 44 20 47 17L57 12.5C59 12 59.5 13.5 58 14.5L50 21C48 26 42 30 32 30H20C16.5 30 14 29 14 27Z"
        fill="currentColor"
      />
      <path d="M14.5 23C9 22 6 24.5 7 27.5C8 30 12 29.5 14.5 27.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M27 18C27 14.5 29 13 31.5 13C34 13 36 14.5 36 18Z" fill="currentColor" />
      <circle cx="31.5" cy="12" r="1.6" fill="currentColor" />
      <path d="M22 30L20 35H43L40.5 30Z" fill="currentColor" />
      <path d="M22 24.5H40" stroke="var(--color-canvas)" strokeOpacity="0.45" strokeWidth="1.2" />
    </svg>
  );
}

export function Flourish({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`flex items-center justify-center gap-3 text-gold sm:gap-4 ${className}`}>
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-gold/60 sm:w-40" />
      <StarGlyph size={10} className="text-rose" />
      <StarGlyph size={7} className="text-gold/80" />
      <MagicLamp className="w-14 sm:w-16" />
      <StarGlyph size={7} className="text-gold/80" />
      <StarGlyph size={10} className="text-teal" />
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold/60 sm:w-40" />
    </div>
  );
}
