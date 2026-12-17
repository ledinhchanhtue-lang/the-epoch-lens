"use client";

import { useCallback, useEffect, useRef } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";

/**
 * "Người Tàng Hình" — bàn phím 2 quãng tám tự nhấn theo một giai điệu (chỉ hình, không tiếng),
 * khách bấm chuột / chạm / gõ phím thì có tiếng (Web Audio tự tổng hợp, không cần file).
 * Giảm chuyển động → không tự chơi.
 */

const WHITE_SEMITONES = [0, 2, 4, 5, 7, 9, 11];
const BLACK_AFTER = [0, 1, 3, 4, 5]; // phím đen nằm sau phím trắng thứ i trong quãng tám
const OCTAVES = 2;
const BASE_MIDI = 60; // Đô 4

/** name: vị trí trong danh sách tên nốt (content/ui → piano.white / piano.black) */
type Key = { id: string; midi: number; name: number; octave: number; black: boolean; whiteIndex: number };

const KEYS: Key[] = [];
for (let o = 0; o < OCTAVES; o++) {
  WHITE_SEMITONES.forEach((semi, i) =>
    KEYS.push({ id: `w${o * 7 + i}`, midi: BASE_MIDI + o * 12 + semi, name: i, octave: o + 4, black: false, whiteIndex: o * 7 + i }),
  );
  BLACK_AFTER.forEach((i, b) =>
    KEYS.push({ id: `b${o * 5 + b}`, midi: BASE_MIDI + o * 12 + WHITE_SEMITONES[i] + 1, name: b, octave: o + 4, black: true, whiteIndex: o * 7 + i }),
  );
}
const WHITE_COUNT = OCTAVES * 7;
const byMidi = new Map(KEYS.map((k) => [k.midi, k]));

// Phím máy tính → nốt (hàng A–; là phím trắng, hàng W E T Y U O P là phím đen)
const KEYMAP: Record<string, number> = {
  a: 60, w: 61, s: 62, e: 63, d: 64, f: 65, t: 66, g: 67, y: 68, h: 69, u: 70, j: 71,
  k: 72, o: 73, l: 74, p: 75, ";": 76,
};

// Giai điệu ru tự sáng tác: [midi, số phách]
const MELODY: [number, number][] = [
  [64, 1], [67, 1], [69, 2], [67, 1], [64, 1], [62, 2],
  [60, 1], [62, 1], [64, 1], [67, 1], [64, 3], [0, 1],
  [69, 1], [72, 1], [74, 2], [72, 1], [69, 1], [67, 2],
  [66, 1], [67, 1], [69, 1], [71, 1], [72, 3], [0, 2],
];
const BEAT_MS = 420;

export function GhostPiano({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  const label = (k: Key) => `${(k.black ? t.piano.black : t.piano.white)[k.name]} ${k.octave}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<{ ctx: AudioContext; out: GainNode } | null>(null);
  const lastHuman = useRef(0);

  const flash = useCallback((midi: number, ms = 300) => {
    const el = rootRef.current?.querySelector<HTMLElement>(`[data-midi="${midi}"]`);
    if (!el) return;
    el.dataset.down = "true";
    window.setTimeout(() => delete el.dataset.down, ms);
  }, []);

  const play = useCallback(
    (midi: number) => {
      lastHuman.current = performance.now();
      flash(midi, 260);
      if (!audioRef.current) {
        const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new Ctx();
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 2600;
        const out = ctx.createGain();
        out.gain.value = 0.22;
        out.connect(filter).connect(ctx.destination);
        audioRef.current = { ctx, out };
      }
      const { ctx, out } = audioRef.current;
      if (ctx.state === "suspended") void ctx.resume(); // iOS: mở âm sau lần chạm đầu
      const f = 440 * 2 ** ((midi - 69) / 12);
      const t = ctx.currentTime;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(1, t + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
      env.connect(out);
      for (const [type, mult, gain] of [
        ["triangle", 1, 0.8],
        ["sine", 2, 0.25],
        ["sine", 3, 0.08],
      ] as const) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.value = f * mult;
        g.gain.value = gain;
        osc.connect(g).connect(env);
        osc.start(t);
        osc.stop(t + 1.9);
      }
    },
    [flash],
  );

  // Người Tàng Hình tự chơi khi đàn đang hiện trên màn hình và khách không bấm trong 5 giây gần nhất
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    let step = 0;
    let timer = 0;
    const tick = () => {
      const [midi, beats] = MELODY[step];
      step = (step + 1) % MELODY.length;
      if (visible && midi && performance.now() - lastHuman.current > 5000) flash(midi, beats * BEAT_MS * 0.8);
      timer = window.setTimeout(tick, beats * BEAT_MS);
    };
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.3 });
    io.observe(root);
    timer = window.setTimeout(tick, 900);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [flash]);

  useEffect(() => () => void audioRef.current?.ctx.close(), []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    const midi = KEYMAP[e.key.toLowerCase()];
    if (midi && byMidi.has(midi)) {
      e.preventDefault();
      play(midi);
    }
  };

  const w = 100 / WHITE_COUNT;
  return (
    <div
      ref={rootRef}
      role="group"
      tabIndex={0}
      aria-label={t.piano.label}
      onKeyDown={onKeyDown}
      className={`group/piano relative select-none [perspective:1100px] focus-visible:outline-offset-8 ${className}`}
    >
      <div className="relative origin-bottom [transform:rotateX(24deg)]">
        {/* ánh sáng hắt lên thành đàn */}
        <div className="pointer-events-none absolute -inset-x-6 -top-8 h-16 animate-key-glow bg-[radial-gradient(ellipse_at_center,rgb(224_183_94/0.4),transparent_70%)]" />
        <div className="relative flex h-40 border-t-4 border-gold/70 bg-[#120821] p-1 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.9)] sm:h-52 lg:h-60">
          {KEYS.filter((k) => !k.black).map((k) => (
            <button
              key={k.id}
              type="button"
              tabIndex={-1}
              data-midi={k.midi}
              aria-label={label(k)}
              onPointerDown={(e) => {
                e.preventDefault();
                play(k.midi);
              }}
              className="relative mx-px h-full flex-1 rounded-b-[3px] bg-gradient-to-b from-[#f3ede1] to-[#d9d0bf] shadow-[inset_0_-6px_0_#bdb29d] transition-[transform,box-shadow,background] duration-150 data-[down=true]:translate-y-[3px] data-[down=true]:from-[#f6e6bf] data-[down=true]:to-[#e2c487] data-[down=true]:shadow-[inset_0_-2px_0_#bdb29d,0_0_28px_rgb(226_196_135/0.75)]"
            />
          ))}
          {KEYS.filter((k) => k.black).map((k) => (
            <button
              key={k.id}
              type="button"
              tabIndex={-1}
              data-midi={k.midi}
              aria-label={label(k)}
              onPointerDown={(e) => {
                e.preventDefault();
                play(k.midi);
              }}
              style={{ left: `calc(${(k.whiteIndex + 1) * w}% - ${w * 0.32}%)`, width: `${w * 0.64}%` }}
              className="absolute top-1 z-10 h-[60%] rounded-b-[3px] bg-gradient-to-b from-[#2a2724] to-[#0b0a09] shadow-[inset_0_-5px_0_#000,0_4px_6px_rgb(0_0_0/0.5)] transition-[transform,box-shadow] duration-150 data-[down=true]:translate-y-[3px] data-[down=true]:shadow-[inset_0_-2px_0_#000,0_0_22px_rgb(226_196_135/0.8)]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
