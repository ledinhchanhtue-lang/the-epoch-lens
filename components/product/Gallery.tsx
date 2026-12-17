"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { ChevronIcon, CloseIcon, PlayIcon } from "@/components/ui/icons";
import type { Media } from "@/lib/content/schema";

/** Ảnh/video sản phẩm + lightbox toàn màn hình: vuốt, phím mũi tên, bấm để phóng to, Esc để đóng. */
export function Gallery({ media }: { media: Media[] }) {
  const { t, fill } = useI18n();
  const [current, setCurrent] = useState(0);
  const [zoom, setZoom] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);

  useLayoutEffect(() => {
    const d = dialogRef.current;
    return () => d?.close();
  }, []);

  const go = (delta: number) => {
    setZoom(false);
    setCurrent((i) => (i + delta + media.length) % media.length);
  };
  const open = (i: number) => {
    setCurrent(i);
    setZoom(false);
    dialogRef.current?.showModal();
  };
  const m = media[current];

  return (
    <div>
      <button
        type="button"
        onClick={() => open(current)}
        aria-label={fill(t.gallery.fullscreen, { alt: m.alt })}
        className="arch group relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden border border-gold/30 bg-surface"
      >
        <Image
          src={m.type === "video" ? (m.poster ?? m.src) : m.src}
          alt={m.alt}
          fill
          priority
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="object-cover transition-transform duration-700 ease-calm group-hover:scale-[1.02]"
        />
        {m.type === "video" && (
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid size-16 place-items-center rounded-full border border-gold bg-canvas/70 text-gold">
              <PlayIcon />
            </span>
          </span>
        )}
      </button>

      {media.length > 1 && (
        <ul className="mt-4 grid grid-cols-5 gap-3">
          {media.map((x, i) => (
            <li key={x.src}>
              <button
                type="button"
                onClick={() => setCurrent(i)}
                aria-label={fill(t.gallery.viewImage, { n: i + 1, alt: x.alt })}
                aria-current={i === current || undefined}
                className="relative block aspect-square w-full overflow-hidden border border-line opacity-60 transition hover:opacity-100 aria-[current=true]:border-gold aria-[current=true]:opacity-100"
              >
                <Image src={x.type === "video" ? (x.poster ?? x.src) : x.src} alt="" fill sizes="120px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialogRef}
        aria-label={t.gallery.dialog}
        data-theme="dark"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 p-0 text-ivory backdrop:bg-black/80"
      >
        <div
          className="relative flex h-full items-center justify-center"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          {m.type === "video" ? (
            <video key={m.src} src={m.src} poster={m.poster} controls autoPlay playsInline className="max-h-[88vh] max-w-[94vw]" />
          ) : (
            <button
              type="button"
              onClick={() => setZoom((z) => !z)}
              aria-label={zoom ? t.gallery.zoomOut : t.gallery.zoomIn}
              className={`relative h-[88vh] w-[94vw] overflow-hidden ${zoom ? "cursor-zoom-out" : "cursor-zoom-in"}`}
            >
              <Image
                src={m.src}
                alt={m.alt}
                fill
                sizes="94vw"
                className={`object-contain transition-transform duration-500 ease-calm ${zoom ? "scale-200" : ""}`}
              />
            </button>
          )}
          <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm text-muted">
            {current + 1} / {media.length} · {m.alt}
          </p>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={t.gallery.close}
            className="absolute right-4 top-4 grid size-12 place-items-center border border-line bg-canvas/70 hover:border-gold hover:text-gold"
          >
            <CloseIcon />
          </button>
          {media.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={t.gallery.prev}
                className="absolute left-4 top-1/2 grid size-12 -translate-y-1/2 rotate-180 place-items-center border border-line bg-canvas/70 hover:border-gold hover:text-gold"
              >
                <ChevronIcon />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={t.gallery.next}
                className="absolute right-4 top-1/2 grid size-12 -translate-y-1/2 place-items-center border border-line bg-canvas/70 hover:border-gold hover:text-gold"
              >
                <ChevronIcon />
              </button>
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
