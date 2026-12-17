/**
 * Sinh ảnh placeholder SVG cho mọi đường dẫn /media/placeholder/*.svg được nhắc tới trong /content.
 * Tỷ lệ theo tiền tố tên file: hero- 16:9 lớn · cover- 16:9 · review- 1:1 · còn lại 4:5.
 * Chạy: npm run placeholders
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "media", "placeholder");
const TONES = ["#e0b75e", "#9b6cf2", "#d07aa8", "#4fb3ad", "#7a8cf0"];

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });
}

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

function size(name: string): [number, number] {
  if (name.startsWith("hero-")) return [1920, 1080];
  if (name.startsWith("cover-")) return [1600, 900];
  if (name.startsWith("review-")) return [800, 800];
  return [800, 1000];
}

function svg(name: string) {
  const [w, h] = size(name);
  const k = hash(name);
  const tone = TONES[k % TONES.length];
  const cx = 0.3 + ((k >> 3) % 40) / 100;
  const cy = 0.25 + ((k >> 7) % 35) / 100;
  const label = name
    .replace(/^(hero|cover|review|cat)-/, "")
    .replace(/-\d+$/, "")
    .replace(/-/g, " ")
    .toUpperCase();
  const fs1 = Math.round(Math.min(w, h) * 0.035);
  const fs2 = Math.round(fs1 * 0.62);
  const s = Math.round(fs1 * 1.4);
  // Ảnh dọc: đặt nhãn ở 1/3 trên để không đè chữ tiêu đề nằm ở đáy thẻ
  const my = h > w ? h * 0.32 : h / 2;
  const sx = w / 2;
  const sy = my - fs1 * 2.2;
  const star = Array.from({ length: 16 }, (_, i) => i)
    .map((i) => {
      const r = i % 2 === 0 ? s : s * 0.62;
      const a = ((-90 + i * 22.5) * Math.PI) / 180;
      return `${(sx + r * Math.cos(a)).toFixed(1)},${(sy + r * Math.sin(a)).toFixed(1)}`;
    })
    .join(" ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <radialGradient id="g" cx="${cx}" cy="${cy}" r="0.95">
      <stop offset="0" stop-color="${tone}" stop-opacity="0.5"/>
      <stop offset="0.42" stop-color="#2a1a4a"/>
      <stop offset="1" stop-color="#0f071e"/>
    </radialGradient>
    <filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.6 0"/></filter>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/>
  <rect width="${w}" height="${h}" filter="url(#n)" opacity="0.07"/>
  <polygon points="${star}" fill="none" stroke="#e0b75e" stroke-width="1.5" stroke-opacity="0.8"/>
  <text x="${w / 2}" y="${my + fs1 * 0.4}" text-anchor="middle" font-family="Arial, sans-serif" font-size="${fs1}" font-weight="700" letter-spacing="${fs1 * 0.3}" fill="#e0b75e">ẢNH MẪU</text>
  <text x="${w / 2}" y="${my + fs1 * 2}" text-anchor="middle" font-family="Arial, sans-serif" font-size="${fs2}" letter-spacing="${fs2 * 0.2}" fill="#ab9fc9">${label}</text>
</svg>
`;
}

const files = [...walk(path.join(ROOT, "content")), ...walk(path.join(ROOT, "app"))].filter((f) => /\.(mdx|json|tsx)$/.test(f));
const names = new Set<string>();
for (const f of files)
  for (const m of fs.readFileSync(f, "utf8").matchAll(/\/media\/placeholder\/([a-z0-9-]+)\.svg/g)) names.add(m[1]);

fs.mkdirSync(OUT, { recursive: true });
for (const n of names) fs.writeFileSync(path.join(OUT, `${n}.svg`), svg(n));
console.log(`✔ Đã tạo ${names.size} ảnh placeholder trong public/media/placeholder/`);
