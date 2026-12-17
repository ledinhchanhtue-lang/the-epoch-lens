import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FileEditor } from "@/components/admin/FileEditor";
import type { JS } from "@/components/admin/SchemaForm";
import { requireAdmin } from "@/lib/admin/auth";
import { describeFile, entryName, formSchema, GROUP_LABEL, listEntries, parseFile, type FileDef } from "@/lib/admin/catalog";
import { getSnapshot } from "@/lib/admin/repo";

type Props = PageProps<"/admin/edit/[...file]">;

const filePath = async (params: Props["params"]) => (await params).file.map((s) => decodeURIComponent(s)).join("/");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const def = describeFile(await filePath(params));
  return { title: def?.title ?? "Sửa" };
}

/** Bản tiếng Anh chưa có → điền sẵn phần chữ từ bản tiếng Việt để dịch */
function overlayFrom(def: FileDef, vi: Record<string, unknown>): Record<string, unknown> {
  if (def.entry?.type === "story") return { title: vi.title, excerpt: vi.excerpt, coverAlt: vi.coverAlt };
  type Opt = { id: string; label: string; type: string; help?: string; choices?: { label: string }[] };
  const out: Record<string, unknown> = { name: vi.name, hook: vi.hook };
  if (vi.tickerQuote) out.tickerQuote = vi.tickerQuote;
  if (Array.isArray(vi.media)) out.mediaAlt = (vi.media as { alt: string }[]).map((m) => m.alt);
  if (vi.specs && Object.keys(vi.specs).length) out.specs = vi.specs;
  if (Array.isArray(vi.options) && vi.options.length)
    out.options = (vi.options as Opt[]).map((o) =>
      o.type === "select" ? { id: o.id, label: o.label, choices: o.choices?.map((c) => c.label) } : { id: o.id, label: o.label, ...(o.help ? { help: o.help } : {}) },
    );
  if (Array.isArray(vi.journey)) out.journey = (vi.journey as { title: string; caption: string }[]).map((j) => ({ title: j.title, caption: j.caption }));
  if (vi.historical) {
    const h = vi.historical as { period: string; place: string };
    out.historical = { period: h.period, place: h.place };
  }
  if (Array.isArray(vi.tags) && vi.tags.length) out.tags = vi.tags;
  return out;
}

export default async function EditPage({ params }: Props) {
  await requireAdmin();
  const path = await filePath(params);
  const def = describeFile(path);
  if (!def) notFound();
  const snap = await getSnapshot();
  const raw = snap.files.get(path);
  const viDef = def.lang === "en" && def.counterpart ? describeFile(def.counterpart) : null;
  const viRaw = viDef ? snap.files.get(viDef.path) : undefined;

  let data: unknown;
  let body = "";
  let isNew = false;
  let missing = false;
  try {
    if (raw !== undefined) ({ data, body } = parseFile(def, raw));
    else if (def.entry && viDef && viRaw !== undefined) {
      const vi = parseFile(viDef, viRaw);
      data = overlayFrom(def, vi.data as Record<string, unknown>);
      body = vi.body;
      isNew = true;
    } else missing = true;
  } catch (e) {
    return (
      <div className="max-w-2xl border border-danger/40 bg-danger/5 p-5 text-sm">
        <p className="font-semibold text-danger">File {path} đang bị lỗi cú pháp nên không mở được bằng form.</p>
        <p className="mt-2">{(e as Error).message}</p>
        <p className="mt-2 text-muted">Cần sửa trực tiếp trên GitHub hoặc nhờ kỹ thuật hỗ trợ.</p>
      </div>
    );
  }

  if (missing) notFound();
  const reference = viDef && viRaw !== undefined ? parseFile(viDef, viRaw).data : null;
  const { products, stories } = listEntries(snap);
  const slugOf = (f: string) => f.split("/").pop()!.replace(/\.mdx$/, "");
  const entryTitle = def.entry ? entryName(raw ?? viRaw, def.entry.slug) : def.title;
  const viewUrl = def.entry
    ? `${def.lang === "en" ? "/en" : ""}/${def.entry.type === "product" ? "san-pham" : "cau-chuyen"}/${def.entry.slug}`
    : undefined;
  const tabs = def.counterpart
    ? {
        vi: `/admin/edit/${def.lang === "vi" ? def.path : def.counterpart}`,
        en: `/admin/edit/${def.lang === "en" ? def.path : def.counterpart}`,
      }
    : undefined;

  return (
    <FileEditor
      key={path}
      path={path}
      kind={def.kind}
      lang={def.lang}
      title={def.entry ? entryTitle : def.title.replace(/ — (Tiếng Việt|English)$/, "")}
      subtitle={GROUP_LABEL[def.group]}
      schema={formSchema(def) as JS | null}
      data={data}
      body={body}
      bodyLabel={def.entry?.type === "product" ? "Lời tự sự của Người Kể Chuyện" : "Nội dung câu chuyện"}
      hash={snap.hashes.get(path) ?? null}
      isNew={isNew}
      reference={reference}
      tabs={tabs}
      viewUrl={viewUrl}
      deletable={Boolean(def.entry && def.lang === "vi")}
      slugs={{
        products: products.map((p) => ({ value: slugOf(p.path), label: p.name })),
        stories: stories.map((s) => ({ value: slugOf(s.path), label: s.name })),
      }}
      media={[...snap.media].filter((m) => /\.(jpe?g|png|webp|avif|gif|svg|mp4|webm)$/i.test(m)).sort()}
    />
  );
}
