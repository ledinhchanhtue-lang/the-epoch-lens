"use client";

import { createContext, useContext, useId, useState } from "react";
import { ENUM_LABELS, HIDDEN_KEYS, labelFor, LONG_KEYS, MEDIA_KEYS } from "./labels";
import { MediaInput, MediaLibraryContext } from "./MediaInput";

/* Form tự sinh từ JSON Schema (chuyển từ zod schema của web). Không có schema → sửa theo dữ liệu sẵn có. */

export type JS = {
  type?: string | string[];
  properties?: Record<string, JS>;
  required?: string[];
  items?: JS;
  anyOf?: JS[];
  oneOf?: JS[];
  enum?: unknown[];
  const?: unknown;
  default?: unknown;
  maxLength?: number;
  minItems?: number;
  minimum?: number;
  maximum?: number;
  pattern?: string;
  format?: string;
};

type Key = string | number;
type Path = Key[];
export type SlugOption = { value: string; label: string };

type Ctx = {
  errors: Map<string, string>;
  reference: unknown;
  /** Bản tiếng Anh: hiện câu tiếng Việt tương ứng dưới mỗi ô */
  refLabel?: string;
  slugs: { products: SlugOption[]; stories: SlugOption[] };
};
const FormCtx = createContext<Ctx>({ errors: new Map(), reference: null, slugs: { products: [], stories: [] } });

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const typeOf = (s: JS | null | undefined) => (Array.isArray(s?.type) ? s.type[0] : s?.type);
const pathKey = (p: Path) => p.join(".");

function getAt(root: unknown, p: Path): unknown {
  let cur = root;
  for (const k of p) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[k as string];
  }
  return cur;
}

/** Câu tiếng Việt ứng với một ô của bản tiếng Anh (một vài khoá đặt khác chỗ) */
function referenceAt(ref: unknown, p: Path): unknown {
  if (p[0] === "mediaAlt" && typeof p[1] === "number") return getAt(ref, ["media", p[1], "alt"]);
  if (p[0] === "options" && p[2] === "choices" && typeof p[3] === "number") return getAt(ref, ["options", p[1], "choices", p[3], "label"]);
  return getAt(ref, p);
}

export function defaultFor(s: JS | undefined | null): unknown {
  if (!s) return "";
  if (s.default !== undefined) return structuredClone(s.default);
  if (s.const !== undefined) return s.const;
  if (s.enum?.length) return s.enum[0];
  if (s.anyOf?.length) return defaultFor(s.anyOf[0]);
  switch (typeOf(s)) {
    case "object": {
      const out: Record<string, unknown> = {};
      for (const k of s.required ?? []) out[k] = defaultFor(s.properties?.[k]);
      return out;
    }
    case "array":
      return Array.from({ length: s.minItems ?? 0 }, () => defaultFor(s.items));
    case "number":
    case "integer":
      return s.minimum ?? 0;
    case "boolean":
      return false;
    default:
      return "";
  }
}

function summary(v: unknown): string {
  if (typeof v === "string") return v;
  if (!isObj(v)) return "";
  for (const k of ["name", "title", "label", "eyebrow", "text", "id", "src", "slug"]) {
    const x = v[k];
    if (typeof x === "string" && x.trim()) return x;
  }
  return "";
}

const vnd = (n: number) => `${n.toLocaleString("vi-VN")} ₫`;

// ───────────────────────── Khung chung của một ô ─────────────────────────

function FieldShell({
  id,
  label,
  path,
  hint,
  children,
  inline = false,
}: {
  id?: string;
  label: string;
  path: Path;
  hint?: React.ReactNode;
  children: React.ReactNode;
  inline?: boolean;
}) {
  const { errors, reference, refLabel } = useContext(FormCtx);
  const err = errors.get(pathKey(path));
  const ref = refLabel ? referenceAt(reference, path) : undefined;
  return (
    <div className={inline ? "flex items-center gap-3" : ""} data-error={err ? "" : undefined}>
      <label htmlFor={id} className={`text-sm font-medium ${inline ? "order-2" : "mb-1 block"}`}>
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {typeof ref === "string" && ref && (
        <p className="mt-1 text-xs text-muted">
          <span className="font-semibold">{refLabel}:</span> {ref}
        </p>
      )}
      {err && (
        <p role="alert" className="mt-1 text-xs font-medium text-danger">
          {err}
        </p>
      )}
    </div>
  );
}

const inputCls = (bad: boolean) =>
  `block w-full border bg-white px-3 py-2 text-[0.95rem] focus:outline-none focus:ring-2 focus:ring-violet/30 ${bad ? "border-danger" : "border-line focus:border-violet"}`;

// ───────────────────────── Các loại ô ─────────────────────────

function StringField({ s, value, onChange, path, label, optional }: FieldProps & { value: unknown }) {
  const id = useId();
  const { errors, slugs } = useContext(FormCtx);
  const key = path[path.length - 1];
  const parentKey = path[path.length - 2];
  const v = typeof value === "string" ? value : value == null ? "" : String(value);
  const bad = errors.has(pathKey(path));
  const set = (x: string) => onChange(optional && x === "" ? undefined : x);

  // Chọn sản phẩm / câu chuyện theo tên thay vì gõ mã
  const slugList =
    key === "productSlug" || parentKey === "products" ? slugs.products : parentKey === "relatedStories" ? slugs.stories : null;
  if (slugList?.length) {
    return (
      <FieldShell id={id} label={label} path={path}>
        <select id={id} value={v} onChange={(e) => set(e.target.value)} className={inputCls(bad)}>
          {!slugList.some((o) => o.value === v) && <option value={v}>{v || "— chọn —"}</option>}
          {slugList.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </FieldShell>
    );
  }

  if (MEDIA_KEYS.has(String(key)) || (key === "media" && typeof value !== "object")) {
    return (
      <FieldShell id={id} label={label} path={path}>
        <MediaInput id={id} value={v} onChange={set} invalid={bad} />
      </FieldShell>
    );
  }

  if (s?.pattern === "^\\d{4}-\\d{2}-\\d{2}$") {
    return (
      <FieldShell id={id} label={label} path={path}>
        <input id={id} type="date" value={v} onChange={(e) => set(e.target.value)} className={inputCls(bad)} />
      </FieldShell>
    );
  }
  if (s?.pattern === "^\\d{4}-(0[1-9]|1[0-2])$") {
    return (
      <FieldShell id={id} label={label} path={path}>
        <input id={id} type="month" value={v} onChange={(e) => set(e.target.value)} className={inputCls(bad)} />
      </FieldShell>
    );
  }

  const long = LONG_KEYS.has(String(key)) || v.length > 90 || v.includes("\n");
  const big = key === "body";
  const hint = (
    <>
      {s?.maxLength ? (
        <span className={v.length > s.maxLength ? "font-semibold text-danger" : ""}>
          {v.length}/{s.maxLength} ký tự.{" "}
        </span>
      ) : null}
      {/\{[a-z_]+\}/i.test(v) ? "Giữ nguyên các chữ trong ngoặc nhọn như {n} — hệ thống tự điền giá trị vào đó." : null}
      {big ? " Markdown: ## Tiêu đề · **chữ đậm** · > trích dẫn · - gạch đầu dòng." : null}
    </>
  );
  return (
    <FieldShell id={id} label={label} path={path} hint={hint}>
      {long ? (
        <textarea
          id={id}
          value={v}
          onChange={(e) => set(e.target.value)}
          rows={big ? 14 : Math.min(8, Math.max(2, Math.ceil(v.length / 80) + v.split("\n").length - 1))}
          className={`${inputCls(bad)} leading-relaxed`}
        />
      ) : (
        <input id={id} type="text" value={v} onChange={(e) => set(e.target.value)} className={inputCls(bad)} />
      )}
    </FieldShell>
  );
}

function NumberField({ s, value, onChange, path, label, optional }: FieldProps & { value: unknown }) {
  const id = useId();
  const { errors } = useContext(FormCtx);
  const key = String(path[path.length - 1]);
  const money = /price|fee|shipping|priceDelta|From$/i.test(key);
  const n = typeof value === "number" ? value : undefined;
  return (
    <FieldShell id={id} label={label} path={path} hint={money && n !== undefined ? `= ${vnd(n)}` : undefined}>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        step={typeOf(s) === "integer" || money ? 1 : "any"}
        min={s?.minimum}
        max={s?.maximum}
        value={n ?? ""}
        onChange={(e) => {
          const raw = e.target.value;
          if (raw === "") return onChange(optional ? undefined : 0);
          const x = Number(raw);
          if (!Number.isNaN(x)) onChange(x);
        }}
        className={`${inputCls(errors.has(pathKey(path)))} max-w-60`}
      />
    </FieldShell>
  );
}

function BoolField({ s, value, onChange, path, label }: FieldProps & { value: unknown }) {
  const id = useId();
  // ô chưa khai báo trong file → hiện giá trị mặc định của web
  const checked = (value ?? s?.default) === true;
  return (
    <FieldShell id={id} label={label} path={path} inline>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-5 accent-violet" />
    </FieldShell>
  );
}

function EnumField({ s, value, onChange, path, label }: FieldProps & { value: unknown }) {
  const id = useId();
  const { errors } = useContext(FormCtx);
  const opts = s!.enum!;
  return (
    <FieldShell id={id} label={label} path={path}>
      <select
        id={id}
        value={String(value ?? "")}
        onChange={(e) => onChange(opts.find((o) => String(o) === e.target.value))}
        className={`${inputCls(errors.has(pathKey(path)))} max-w-sm`}
      >
        {opts.map((o) => (
          <option key={String(o)} value={String(o)}>
            {ENUM_LABELS[String(o)] ?? String(o)}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

function ObjectField({
  s,
  value,
  onChange,
  path,
  label,
  optional,
  hideKeys = [],
  bare = false,
}: FieldProps & { value: unknown; hideKeys?: string[]; bare?: boolean }) {
  const { errors } = useContext(FormCtx);
  const obj = isObj(value) ? value : undefined;
  const err = errors.get(pathKey(path));
  if (!obj) {
    return (
      <div>
        <button type="button" onClick={() => onChange(defaultFor(s ?? { type: "object" }))} className="text-sm font-medium text-violet hover:underline">
          + Thêm {label.toLowerCase()}
        </button>
        {err && <p className="mt-1 text-xs font-medium text-danger">{err}</p>}
      </div>
    );
  }
  const props = s?.properties ?? Object.fromEntries(Object.keys(obj).map((k) => [k, null as unknown as JS]));
  const required = new Set(s?.properties ? (s.required ?? []) : Object.keys(obj));
  const keys = Object.keys(props).filter((k) => !HIDDEN_KEYS.has(k) && !hideKeys.includes(k));
  const body = (
    <div className="space-y-4">
      {err && <p className="text-xs font-medium text-danger">{err}</p>}
      {keys.map((k) => (
        <Field
          key={k}
          s={props[k]}
          value={obj[k]}
          path={[...path, k]}
          label={labelFor(k)}
          optional={!required.has(k)}
          onChange={(nv) => {
            const next = { ...obj };
            if (nv === undefined) delete next[k];
            else next[k] = nv;
            onChange(next);
          }}
        />
      ))}
    </div>
  );
  if (bare) return body;
  return (
    <fieldset className="border border-line bg-white/60 p-4">
      <legend className="flex items-center gap-3 px-1 text-sm font-semibold">
        {label}
        {optional && (
          <button type="button" onClick={() => onChange(undefined)} className="text-xs font-normal text-muted hover:text-danger">
            (bỏ phần này)
          </button>
        )}
      </legend>
      {body}
    </fieldset>
  );
}

function ArrayField({ s, value, onChange, path, label, optional }: FieldProps & { value: unknown }) {
  const { errors } = useContext(FormCtx);
  const list = Array.isArray(value) ? value : [];
  const items = s?.items ?? null;
  const simple = items ? ["string", "number", "integer"].includes(typeOf(items) ?? "") && !items.enum : list.every((x) => typeof x !== "object");
  const [openNew, setOpenNew] = useState<number | null>(null);
  const err = errors.get(pathKey(path));
  const min = s?.minItems ?? 0;
  const set = (next: unknown[]) => onChange(next.length === 0 && optional ? undefined : next);
  const move = (i: number, d: number) => {
    const next = [...list];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x);
    set(next);
  };
  const add = () => {
    const proto = items ? defaultFor(items) : list.length ? structuredClone(list[list.length - 1]) : "";
    setOpenNew(list.length);
    set([...list, proto]);
  };
  const controls = (i: number) => (
    <span className="flex shrink-0 items-center gap-1 text-xs">
      <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="px-1.5 py-0.5 text-muted hover:text-ivory disabled:opacity-30" aria-label="Lên trên">
        ↑
      </button>
      <button type="button" disabled={i === list.length - 1} onClick={() => move(i, 1)} className="px-1.5 py-0.5 text-muted hover:text-ivory disabled:opacity-30" aria-label="Xuống dưới">
        ↓
      </button>
      <button
        type="button"
        disabled={list.length <= min}
        onClick={() => set(list.filter((_, j) => j !== i))}
        className="px-1.5 py-0.5 text-muted hover:text-danger disabled:opacity-30"
        aria-label="Xoá"
      >
        ✕
      </button>
    </span>
  );
  // Danh sách mà bản tiếng Anh phải khớp số lượng với bản Việt → không cho thêm/bớt
  const fixed = !items && !s;

  return (
    <fieldset className="border border-line bg-white/60 p-4">
      <legend className="px-1 text-sm font-semibold">
        {label} <span className="font-normal text-muted">({list.length})</span>
      </legend>
      {err && <p className="mb-2 text-xs font-medium text-danger">{err}</p>}
      <div className="space-y-3">
        {list.map((item, i) =>
          simple ? (
            <div key={i} className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <Field s={items} value={item} path={[...path, i]} label={`${labelFor(i)}`} onChange={(nv) => set(list.map((x, j) => (j === i ? (nv ?? "") : x)))} />
              </div>
              {!fixed && <div className="pt-6">{controls(i)}</div>}
            </div>
          ) : (
            <details key={i} open={list.length <= 3 || openNew === i || errorsUnder(errors, [...path, i])} className="border border-line bg-white">
              <summary className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm">
                <span className="font-medium text-muted">{labelFor(i)}</span>
                <span className="min-w-0 flex-1 truncate">{summary(item)}</span>
                {errorsUnder(errors, [...path, i]) && <span className="text-xs font-semibold text-danger">có lỗi</span>}
                {!fixed && controls(i)}
              </summary>
              <div className="border-t border-line p-4">
                <Field s={items} value={item} path={[...path, i]} label="" bare onChange={(nv) => set(list.map((x, j) => (j === i ? nv : x)))} />
              </div>
            </details>
          ),
        )}
      </div>
      {!fixed && (
        <button type="button" onClick={add} className="mt-3 text-sm font-medium text-violet hover:underline">
          + Thêm
        </button>
      )}
    </fieldset>
  );
}

function errorsUnder(errors: Map<string, string>, p: Path) {
  const k = pathKey(p);
  for (const e of errors.keys()) if (e === k || e.startsWith(`${k}.`)) return true;
  return false;
}

/** Tuỳ chọn sản phẩm có nhiều dạng (chọn trong danh sách / chữ ngắn / đoạn văn) */
function UnionField({ s, value, onChange, path, label, bare }: FieldProps & { value: unknown; bare?: boolean }) {
  const id = useId();
  const variants = s!.anyOf ?? s!.oneOf ?? [];
  const typeVals = (v: JS) => {
    const t = v.properties?.type;
    return t?.const !== undefined ? [t.const] : (t?.enum ?? []);
  };
  const cur = isObj(value) ? value : {};
  let vi = variants.findIndex((v) => typeVals(v).includes(cur.type));
  if (vi < 0) vi = 0;
  const all = variants.flatMap((v, i) => typeVals(v).map((t) => ({ t, i })));
  const content = (
    <div className="space-y-4">
      {all.length > 1 && (
        <div>
          <label htmlFor={id} className="mb-1 block text-sm font-medium">
            Loại tuỳ chọn
          </label>
          <select
            id={id}
            value={String(cur.type ?? "")}
            onChange={(e) => {
              const pick = all.find((x) => String(x.t) === e.target.value)!;
              if (pick.i === vi) return onChange({ ...cur, type: pick.t });
              const base = defaultFor(variants[pick.i]) as Record<string, unknown>;
              onChange({ ...base, id: cur.id ?? base.id, label: cur.label ?? base.label, required: cur.required ?? base.required, type: pick.t });
            }}
            className={`${inputCls(false)} max-w-sm`}
          >
            {all.map((x) => (
              <option key={String(x.t)} value={String(x.t)}>
                {ENUM_LABELS[String(x.t)] ?? String(x.t)}
              </option>
            ))}
          </select>
        </div>
      )}
      <ObjectField s={variants[vi]} value={value} onChange={onChange} path={path} label={label} hideKeys={["type"]} bare />
    </div>
  );
  return bare ? content : <fieldset className="border border-line bg-white/60 p-4"><legend className="px-1 text-sm font-semibold">{label}</legend>{content}</fieldset>;
}

type FieldProps = {
  s: JS | null | undefined;
  onChange: (v: unknown) => void;
  path: Path;
  label: string;
  optional?: boolean;
};

function Field(props: FieldProps & { value: unknown; bare?: boolean }) {
  const { s, value } = props;
  if (s && (s.anyOf || s.oneOf)) return <UnionField {...props} />;
  if (s?.const !== undefined) return null;
  if (s?.enum) return <EnumField {...props} />;
  const t = typeOf(s) ?? (Array.isArray(value) ? "array" : isObj(value) ? "object" : typeof value === "number" ? "number" : typeof value === "boolean" ? "boolean" : "string");
  switch (t) {
    case "object":
      return <ObjectField {...props} />;
    case "array":
      return <ArrayField {...props} />;
    case "number":
    case "integer":
      return <NumberField {...props} />;
    case "boolean":
      return <BoolField {...props} />;
    default:
      return <StringField {...props} />;
  }
}

export function SchemaForm({
  schema,
  value,
  onChange,
  errors,
  reference,
  refLabel,
  slugs,
  media,
}: {
  schema: JS | null;
  value: unknown;
  onChange: (v: unknown) => void;
  errors: Map<string, string>;
  reference?: unknown;
  refLabel?: string;
  slugs: Ctx["slugs"];
  media: string[];
}) {
  const [library, setLibrary] = useState(media);
  return (
    <MediaLibraryContext.Provider value={{ media: library, addMedia: (src) => setLibrary((l) => (l.includes(src) ? l : [src, ...l])) }}>
      <FormCtx.Provider value={{ errors, reference, refLabel, slugs }}>
        <Field s={schema} value={value} onChange={onChange} path={[]} label="" bare />
      </FormCtx.Provider>
    </MediaLibraryContext.Provider>
  );
}
