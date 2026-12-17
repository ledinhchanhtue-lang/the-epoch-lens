"use client";

import { createContext, useContext, useRef, useState } from "react";
import { uploadMedia } from "@/app/admin/actions";

/** Danh sách ảnh/video có sẵn trong public/media — dùng cho hộp "Chọn ảnh" */
export const MediaLibraryContext = createContext<{ media: string[]; addMedia: (src: string) => void }>({
  media: [],
  addMedia: () => {},
});

/** Ảnh vừa tải lên chưa có trên web (đợi web cập nhật) → xem trước bằng bản trong trình duyệt */
const PREVIEWS = new Map<string, string>();
const isVideo = (src: string) => /\.(mp4|webm)$/i.test(src);

function Thumb({ src, className = "" }: { src: string; className?: string }) {
  const [broken, setBroken] = useState(false);
  const url = PREVIEWS.get(src) ?? src;
  if (!src.startsWith("/media/")) return <span className={`grid place-items-center bg-surface text-[0.65rem] text-muted ${className}`}>—</span>;
  if (isVideo(src)) return <span className={`grid place-items-center bg-surface text-xs text-muted ${className}`}>▶ video</span>;
  if (broken)
    return <span className={`grid place-items-center bg-surface p-1 text-center text-[0.6rem] leading-tight text-muted ${className}`}>chưa có trên web</span>;
  // eslint-disable-next-line @next/next/no-img-element -- ảnh xem trước trong trang quản trị
  return <img src={url} alt="" onError={() => setBroken(true)} className={`bg-surface object-cover ${className}`} />;
}

export function MediaInput({ id, value, onChange, invalid }: { id: string; value: string; onChange: (v: string) => void; invalid: boolean }) {
  const { media, addMedia } = useContext(MediaLibraryContext);
  const dialog = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [filter, setFilter] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function upload(file: File) {
    setBusy(true);
    setMsg(null);
    const form = new FormData();
    form.set("file", file);
    const res = await uploadMedia(form).catch((e: Error) => ({ ok: false as const, error: e.message }));
    setBusy(false);
    if (!res.ok) return setMsg({ ok: false, text: res.error });
    PREVIEWS.set(res.src!, URL.createObjectURL(file));
    addMedia(res.src!);
    onChange(res.src!);
    setMsg({ ok: true, text: res.note ?? "Đã tải lên." });
  }

  const shown = media.filter((m) => !filter || m.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div>
      <div className="flex items-center gap-3">
        <Thumb src={value} className="size-16 shrink-0 border border-line" />
        <div className="min-w-0 flex-1 space-y-2">
          <input
            id={id}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/media/…"
            className={`block w-full border bg-white px-3 py-2 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-violet/30 ${invalid ? "border-danger" : "border-line focus:border-violet"}`}
          />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => dialog.current?.showModal()} className="border border-line bg-white px-3 py-1 text-xs font-medium hover:border-violet">
              Chọn ảnh có sẵn
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => fileRef.current?.click()}
              className="border border-violet bg-violet px-3 py-1 text-xs font-medium text-white disabled:opacity-60"
            >
              {busy ? "Đang tải lên…" : "Tải ảnh mới"}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void upload(f);
              }}
            />
          </div>
        </div>
      </div>
      {msg && <p className={`mt-1 text-xs ${msg.ok ? "text-ok" : "font-medium text-danger"}`}>{msg.text}</p>}

      <dialog ref={dialog} className="m-auto w-[min(56rem,92vw)] border border-line bg-canvas p-0 text-ivory backdrop:bg-black/40">
        <div className="flex items-center gap-3 border-b border-line bg-white p-4">
          <p className="font-semibold">Chọn ảnh</p>
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Lọc theo tên file…"
            className="min-w-0 flex-1 border border-line px-3 py-1.5 text-sm"
          />
          <button type="button" onClick={() => dialog.current?.close()} className="px-2 text-xl text-muted hover:text-ivory" aria-label="Đóng">
            ×
          </button>
        </div>
        <div className="grid max-h-[65vh] grid-cols-3 gap-3 overflow-y-auto p-4 sm:grid-cols-5">
          {shown.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                onChange(m);
                dialog.current?.close();
              }}
              className={`group border bg-white p-1 text-left ${m === value ? "border-violet ring-2 ring-violet/40" : "border-line hover:border-violet"}`}
            >
              <Thumb src={m} className="aspect-square w-full" />
              <span className="mt-1 block truncate text-[0.65rem] text-muted">{m.replace(/^\/media\//, "")}</span>
            </button>
          ))}
          {!shown.length && <p className="col-span-full text-sm text-muted">Không có ảnh nào khớp.</p>}
        </div>
      </dialog>
    </div>
  );
}
