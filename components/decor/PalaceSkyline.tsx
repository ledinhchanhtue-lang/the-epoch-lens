import { Lantern, type LanternColor } from "./Lantern";

/* Bóng thành phố cung điện ở chân trang: mái vòm củ hành, tháp minaret, cửa sổ thắp đèn.
   Vẽ bằng hàm để dễ chỉnh; màu "mặt đất" = --color-ground nên tự đổi theo Đêm / Ngày. */

const W = 1440;
const H = 220;
const GROUND = 202;

/** Mái vòm củ hành: chân hẹp, phình ra rồi vút nhọn */
function dome(cx: number, base: number, w: number, h: number) {
  const top = base - h;
  return `M${cx - w * 0.38} ${base}C${cx - w * 0.64} ${base - h * 0.36} ${cx - w * 0.44} ${base - h * 0.76} ${cx} ${top}C${cx + w * 0.44} ${base - h * 0.76} ${cx + w * 0.64} ${base - h * 0.36} ${cx + w * 0.38} ${base}Z`;
}
const block = (x: number, w: number, top: number) => `M${x} ${H}V${top}H${x + w}V${H}Z`;
/** Cửa sổ vòm */
const arch = (x: number, y: number, w: number, h: number) =>
  `M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z`;

type Domed = { cx: number; base: number; w: number; h: number };

const BLOCKS: [number, number, number][] = [
  [0, 70, 176],
  [130, 100, 150],
  [230, 72, 166],
  [322, 48, 118],
  [380, 145, 160],
  [556, 56, 96],
  [600, 240, 126],
  [828, 56, 96],
  [930, 132, 154],
  [1080, 50, 130],
  [1140, 150, 168],
  [1350, 90, 160],
];
const DOMES: Domed[] = [
  { cx: 180, base: 150, w: 72, h: 52 },
  { cx: 346, base: 118, w: 54, h: 44 },
  { cx: 420, base: 160, w: 40, h: 30 },
  { cx: 486, base: 160, w: 36, h: 26 },
  { cx: 584, base: 96, w: 58, h: 46 },
  { cx: 720, base: 126, w: 200, h: 96 },
  { cx: 856, base: 96, w: 58, h: 46 },
  { cx: 996, base: 154, w: 66, h: 48 },
  { cx: 1105, base: 130, w: 50, h: 38 },
  { cx: 1214, base: 168, w: 40, h: 28 },
  { cx: 1396, base: 160, w: 52, h: 38 },
];
const MINARETS: { cx: number; top: number }[] = [
  { cx: 96, top: 72 },
  { cx: 534, top: 58 },
  { cx: 906, top: 58 },
  { cx: 1318, top: 82 },
];
/** Cửa sổ thắp đèn [x, y, w, h] */
const WINDOWS: [number, number, number, number][] = [
  [18, 184, 10, 14],
  [44, 186, 8, 12],
  [146, 166, 12, 18],
  [172, 166, 12, 18],
  [198, 166, 12, 18],
  [252, 180, 10, 14],
  [338, 140, 14, 22],
  [400, 176, 10, 14],
  [440, 176, 10, 14],
  [482, 176, 10, 14],
  [572, 112, 12, 20],
  [640, 146, 14, 22],
  [672, 146, 14, 22],
  [702, 150, 36, 52],
  [754, 146, 14, 22],
  [786, 146, 14, 22],
  [844, 112, 12, 20],
  [958, 172, 12, 16],
  [986, 172, 12, 16],
  [1014, 172, 12, 16],
  [1098, 148, 12, 20],
  [1162, 184, 10, 12],
  [1200, 184, 10, 12],
  [1240, 184, 10, 12],
  [1372, 178, 12, 16],
  [1404, 178, 12, 16],
];

const RISING: { left: string; color: LanternColor; delay: string; size: string }[] = [
  { left: "14%", color: "rose", delay: "0s", size: "w-3 sm:w-4" },
  { left: "33%", color: "gold", delay: "-6s", size: "w-4 sm:w-5" },
  { left: "61%", color: "teal", delay: "-3s", size: "w-3 sm:w-4" },
  { left: "79%", color: "gold", delay: "-10s", size: "w-3 sm:w-5" },
  { left: "91%", color: "violet", delay: "-13s", size: "w-3 sm:w-4" },
];

function FlyingCarpet({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 50" aria-hidden className={className}>
      {/* người kể chuyện tí hon ngồi trên thảm */}
      <path d="M53 33L58 19H66L71 33Z" fill="var(--color-violet)" />
      <circle cx="62" cy="14" r="5" fill="#f4d9b8" />
      <path d="M56.5 12.5Q62 4 67.5 12.5Q62 10.5 56.5 12.5Z" fill="var(--color-gold-bright)" />
      <circle cx="62" cy="6.2" r="1.4" fill="var(--color-rose)" />
      <path d="M66 24L76 20" stroke="var(--color-violet)" strokeWidth="3" strokeLinecap="round" />
      {/* tấm thảm gợn sóng */}
      <path d="M10 33Q34 26 60 33T112 31L108 41Q84 35 58 43T5 42Z" fill="var(--color-rose)" />
      <path d="M13 36Q35 30 60 36.5T108 34.5" fill="none" stroke="var(--color-gold-bright)" strokeWidth="1.3" strokeDasharray="3 3" />
      <circle cx="34" cy="37" r="1.6" fill="var(--color-teal)" />
      <circle cx="58" cy="39" r="1.6" fill="var(--color-teal)" />
      <circle cx="84" cy="36" r="1.6" fill="var(--color-teal)" />
      <path d="M5 42L1 46M7 41.5L4 47M110 33L116 33M109 36L115 38" stroke="var(--color-gold-bright)" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function PalaceSkyline() {
  const shapes = [
    ...BLOCKS.map(([x, w, top]) => block(x, w, top)),
    ...DOMES.map((d) => dome(d.cx, d.base, d.w, d.h)),
    ...MINARETS.flatMap(({ cx, top }) => [
      block(cx - 8, 16, top + 22),
      `M${cx - 14} ${top + 52}H${cx + 14}V${top + 58}H${cx - 14}Z`,
      dome(cx, top + 24, 24, 30),
    ]),
    `M0 ${H}V${GROUND}H${W}V${H}Z`,
  ].join("");
  const finials = [...DOMES.map((d) => ({ x: d.cx, y: d.base - d.h })), ...MINARETS.map((m) => ({ x: m.cx, y: m.top - 6 }))];

  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-full h-44 overflow-hidden sm:h-60">
      {/* thảm bay ngang trời */}
      <div className="absolute left-0 top-3 animate-carpet motion-reduce:hidden sm:top-4">
        <FlyingCarpet className="w-20 animate-bob sm:w-28" />
      </div>
      {/* đèn trời bay lên từ mái nhà */}
      {RISING.map((r, i) => (
        <div key={i} className="absolute bottom-10 animate-rise-up motion-reduce:hidden" style={{ left: r.left, animationDelay: r.delay }}>
          <Lantern color={r.color} className={r.size} />
        </div>
      ))}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-28 w-full sm:h-40"
      >
        <defs>
          <filter id="skyline-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* viền ánh trăng: vẽ nét dày trước, phủ khối lên trên → chỉ còn viền ngoài */}
        <path d={shapes} fill="none" stroke="var(--color-gold)" strokeOpacity="0.55" strokeWidth="3" />
        {finials.map((f, i) => (
          <circle key={i} cx={f.x} cy={f.y - 13} r="4" fill="var(--color-gold)" fillOpacity="0.5" />
        ))}
        <path d={shapes} fill="var(--color-ground)" />
        {finials.map((f, i) => (
          <g key={i} fill="var(--color-ground)">
            <rect x={f.x - 1} y={f.y - 12} width="2" height="13" />
            <circle cx={f.x} cy={f.y - 13} r="2.6" />
          </g>
        ))}
        {/* trăng lưỡi liềm trên đỉnh mái vòm lớn */}
        <path d="M720 1a6 6 0 1 0 5.5 8.5a5 5 0 1 1 -5.5 -8.5z" fill="var(--color-gold-bright)" />
        <g fill="#f6cf72" filter="url(#skyline-glow)">
          {WINDOWS.map(([x, y, w, h], i) => (
            <path key={i} d={arch(x, y, w, h)} opacity={i % 4 === 1 ? 0.55 : 0.95} />
          ))}
        </g>
      </svg>
    </div>
  );
}
