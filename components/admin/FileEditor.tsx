"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { deleteEntry, saveFile } from "@/app/admin/actions";
import { SchemaForm, type JS, type SlugOption } from "./SchemaForm";

export type EditorProps = {
  path: string;
  kind: "json" | "mdx";
  lang: "vi" | "en";
  title: string;
  subtitle: string;
  schema: JS | null;
  data: unknown;
  body: string;
  bodyLabel?: string;
  hash: string | null;
  isNew: boolean;
  reference: unknown;
  tabs?: { vi: string; en: string };
  viewUrl?: string;
  deletable: boolean;
  slugs: { products: SlugOption[]; stories: SlugOption[] };
  media: string[];
};

type Status = { kind: "ok" | "error" | "info"; text: string; problems?: string[] } | null;

/** "content/x.mdx → options.0.label: lỗi" → Map("options.0.label" → "lỗi") */
function errorsFor(path: string, problems: string[] = []) {
  const map = new Map<string, string>();
  const prefix = `${path} → `;
  for (const p of problems) {
    if (!p.startsWith(prefix)) continue;
    const rest = p.slice(prefix.length);
    const i = rest.indexOf(": ");
    if (i < 0) continue;
    const at = rest.slice(0, i) === "(gốc)" ? "" : rest.slice(0, i);
    if (!map.has(at)) map.set(at, rest.slice(i + 2));
  }
  return map;
}

export function FileEditor(p: EditorProps) {
  const router = useRouter();
  const [data, setData] = useState<unknown>(p.data);
  const [body, setBody] = useState(p.body);
  const [hash, setHash] = useState(p.hash);
  const [dirty, setDirty] = useState(p.isNew);
  const [status, setStatus] = useState<Status>(
    p.isNew ? { kind: "info", text: "Chưa có bản tiếng Anh — đã điền sẵn từ bản tiếng Việt. Dịch rồi bấm Lưu để tạo." } : null,
  );
  const [pending, start] = useTransition();
  const errors = useMemo(() => errorsFor(p.path, status?.problems), [p.path, status]);

  const save = useCallback(() => {
    start(async () => {
      setStatus({ kind: "info", text: "Đang kiểm tra và lưu…" });
      const res = await saveFile({ path: p.path, data, body, hash }).catch((e: Error) => ({ ok: false as const, error: e.message }));
      if (res.ok) {
        setHash(res.hash ?? null);
        setDirty(false);
        setStatus({ kind: "ok", text: res.note ?? "Đã lưu." });
        router.refresh();
      } else {
        setStatus({ kind: "error", text: res.error, problems: "problems" in res ? res.problems : undefined });
        requestAnimationFrame(() => document.querySelector("[data-error]")?.scrollIntoView({ block: "center", behavior: "smooth" }));
      }
    });
  }, [p.path, data, body, hash, router]);

  // Ctrl/Cmd + S để lưu; nhắc khi rời trang chưa lưu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!pending) save();
      }
    };
    const onLeave = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onLeave);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeunload", onLeave);
    };
  }, [save, dirty, pending]);

  const remove = () => {
    if (!window.confirm(`Xoá "${p.title}"? Bản tiếng Anh (nếu có) cũng bị xoá. Lịch sử vẫn còn trên GitHub nếu cần khôi phục.`)) return;
    start(async () => {
      const res = await deleteEntry({ path: p.path, hash }).catch((e: Error) => ({ ok: false as const, error: e.message }));
      if (res.ok) {
        setDirty(false);
        router.push("/admin");
        router.refresh();
      } else setStatus({ kind: "error", text: res.error, problems: "problems" in res ? res.problems : undefined });
    });
  };

  const tab = (href: string, label: string, active: boolean) => (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`border-b-2 px-4 py-2 text-sm font-medium ${active ? "border-violet text-ivory" : "border-transparent text-muted hover:text-ivory"}`}
    >
      {label}
    </Link>
  );

  return (
    <div className="max-w-4xl pb-28">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="placard text-gold">{p.subtitle}</p>
          <h1 className="display mt-1 text-3xl sm:text-4xl">{p.title}</h1>
        </div>
        <div className="flex items-center gap-3 text-sm">
          {p.viewUrl && (
            <a href={p.viewUrl} target="_blank" rel="noreferrer" className="text-muted hover:text-ivory">
              Xem trên web ↗
            </a>
          )}
          {p.deletable && (
            <button type="button" onClick={remove} disabled={pending} className="border border-danger/40 px-3 py-1.5 text-danger hover:bg-danger/10">
              Xoá
            </button>
          )}
        </div>
      </div>

      {p.tabs && (
        <nav aria-label="Ngôn ngữ" className="mt-6 flex border-b border-line">
          {tab(p.tabs.vi, "Tiếng Việt", p.lang === "vi")}
          {tab(p.tabs.en, "English", p.lang === "en")}
        </nav>
      )}

      {status?.problems && status.problems.length > 0 && (
        <div role="alert" className="mt-6 border border-danger/40 bg-danger/5 p-4 text-sm">
          <p className="font-semibold text-danger">{status.text}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-ivory/85">
            {status.problems.map((x) => (
              <li key={x}>{x.replace(`${p.path} → `, "")}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 space-y-6">
        <SchemaForm
          schema={p.schema}
          value={data}
          onChange={(v) => {
            setData(v);
            setDirty(true);
          }}
          errors={errors}
          reference={p.reference}
          refLabel={p.lang === "en" && p.reference ? "Bản tiếng Việt" : undefined}
          slugs={p.slugs}
          media={p.media}
        />

        {p.kind === "mdx" && (
          <div>
            <label htmlFor="body" className="mb-1 block text-sm font-semibold">
              {p.bodyLabel}
            </label>
            <textarea
              id="body"
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                setDirty(true);
              }}
              rows={18}
              className="block w-full border border-line bg-white px-3 py-2 font-mono text-sm leading-relaxed focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/30"
            />
            <p className="mt-1 text-xs text-muted">Markdown: ## Tiêu đề · **chữ đậm** · *nghiêng* · &gt; trích dẫn · - gạch đầu dòng. Để trống ở bản tiếng Anh = dùng bản tiếng Việt.</p>
          </div>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 backdrop-blur lg:left-[17rem]">
        <div className="flex max-w-4xl items-center gap-4 px-5 py-3 lg:px-10">
          <button
            type="button"
            onClick={save}
            disabled={pending || !dirty}
            className="bg-violet px-6 py-2.5 text-sm font-semibold text-white transition-opacity disabled:opacity-50"
          >
            {pending ? "Đang lưu…" : "Lưu"}
          </button>
          <p
            role="status"
            className={`min-w-0 flex-1 truncate text-sm ${status?.kind === "ok" ? "text-ok" : status?.kind === "error" ? "font-medium text-danger" : "text-muted"}`}
          >
            {status?.text ?? (dirty ? "Có thay đổi chưa lưu." : "Chưa có thay đổi.")}
            {status?.kind !== "info" && dirty && status ? " · Có thay đổi chưa lưu." : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
