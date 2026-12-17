"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createEntry } from "@/app/admin/actions";

/** Tên tiếng Việt → đường dẫn không dấu: "Chiếc Đèn Lồng" → "chiec-den-long" */
function toSlug(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

const field = "mt-1.5 block w-full border border-line bg-white px-3 py-2.5 focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/30";

export function NewEntryForm({ type, entries }: { type: "product" | "story"; entries: { slug: string; name: string }[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [copyFrom, setCopyFrom] = useState(entries[0]?.slug ?? "");
  const [error, setError] = useState<{ text: string; problems?: string[] } | null>(null);
  const [pending, start] = useTransition();
  const finalSlug = slugTouched ? slug : toSlug(name);

  return (
    <form
      className="mt-8 space-y-5 border border-line bg-white p-6"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          const res = await createEntry({ type, slug: finalSlug, name, copyFrom }).catch((x: Error) => ({ ok: false as const, error: x.message }));
          if (res.ok && res.path) {
            router.push(`/admin/edit/${res.path}`);
            router.refresh();
          } else if (!res.ok) setError({ text: res.error, problems: "problems" in res ? res.problems : undefined });
        });
      }}
    >
      <label className="block text-sm font-medium">
        {type === "product" ? "Tên sản phẩm" : "Tiêu đề câu chuyện"}
        <input value={name} onChange={(e) => setName(e.target.value)} required className={field} />
      </label>
      <label className="block text-sm font-medium">
        Đường dẫn trên web
        <div className="mt-1.5 flex items-center border border-line bg-surface text-sm">
          <span className="px-3 text-muted">/{type === "product" ? "san-pham" : "cau-chuyen"}/</span>
          <input
            value={finalSlug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            className="min-w-0 flex-1 border-l border-line bg-white px-3 py-2.5 font-mono focus:outline-none"
          />
        </div>
        <span className="mt-1 block text-xs font-normal text-muted">Chữ thường không dấu, nối bằng gạch ngang. Không đổi được sau khi tạo.</span>
      </label>
      <label className="block text-sm font-medium">
        Sao chép từ
        <select value={copyFrom} onChange={(e) => setCopyFrom(e.target.value)} className={field}>
          {entries.map((x) => (
            <option key={x.slug} value={x.slug}>
              {x.name}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <div role="alert" className="text-sm text-danger">
          <p className="font-medium">{error.text}</p>
          {error.problems && (
            <ul className="mt-1 list-disc pl-5">
              {error.problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      <button type="submit" disabled={pending || !name.trim() || !finalSlug} className="bg-violet px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
        {pending ? "Đang tạo…" : "Tạo rồi mở để sửa"}
      </button>
    </form>
  );
}
