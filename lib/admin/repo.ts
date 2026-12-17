/**
 * Kho nội dung của /admin: đọc toàn bộ content/ + danh sách media, và ghi thay đổi.
 *  - Chế độ "github": đọc/ghi qua GitHub Git Data API (một lần Lưu = một commit, mọi file trong cùng commit).
 *  - Chế độ "local": đọc/ghi thẳng thư mục dự án (npm run dev trên máy).
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { adminConfig } from "./config";

export type Snapshot = {
  /** "content/…" → nội dung chữ */
  files: Map<string, string>;
  /** Mã băm kiểu git (blob sha) của từng file content/… — để phát hiện file bị sửa ở nơi khác */
  hashes: Map<string, string>;
  /** Các file "/media/…" có trong public/ */
  media: Set<string>;
  /** Commit hiện tại (github) hoặc "local" */
  head: string;
};

export type Change =
  | { path: string; text: string }
  | { path: string; bytes: Buffer }
  | { path: string; delete: true };

export class ConflictError extends Error {
  constructor(public file: string) {
    super(`"${file}" vừa được thay đổi ở nơi khác. Tải lại trang để lấy bản mới nhất rồi sửa lại.`);
  }
}

/** Băm giống git: sha1("blob <độ dài>\0<nội dung>") — khớp với sha trong cây thư mục GitHub */
export function blobHash(data: string | Buffer) {
  const buf = typeof data === "string" ? Buffer.from(data, "utf8") : data;
  return createHash("sha1").update(`blob ${buf.length}\0`).update(buf).digest("hex");
}

// ───────────────────────── Đường dẫn được phép ghi ─────────────────────────
const SLUG = "[a-z0-9]+(?:-[a-z0-9]+)*";
const EDITABLE = [
  /^content\/(settings|reviews|categories)\.json$/,
  /^content\/(text|ui)\/(vi|en)\.json$/,
  /^content\/en\/categories\.json$/,
  new RegExp(`^content/(en/)?(products|stories)/${SLUG}\\.mdx$`),
];
export const UPLOAD_EXT = ["jpg", "jpeg", "png", "webp", "avif", "gif", "mp4", "webm"] as const;
const UPLOAD = new RegExp(`^public/media/uploads/${SLUG}\\.(${UPLOAD_EXT.join("|")})$`);

export function isEditablePath(p: string) {
  return EDITABLE.some((re) => re.test(p));
}
function assertWritable(c: Change) {
  const ok = "bytes" in c ? UPLOAD.test(c.path) : isEditablePath(c.path);
  if (!ok) throw new Error(`Không được phép ghi vào "${c.path}"`);
}

// ───────────────────────── Trên máy ─────────────────────────
/** Chỉ chạm vào content/ và public/ (đường dẫn tĩnh để bản build không kéo cả dự án vào server) */
const inContent = (rel: string) => path.join(process.cwd(), "content", rel.replace(/^content\//, ""));
const inPublic = (rel: string) => path.join(process.cwd(), "public", rel.replace(/^public\//, ""));
const onDisk = (rel: string) => (rel.startsWith("content/") ? inContent(rel) : inPublic(rel));

function walk(dir: string, base: string, out: string[] = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = `${base}/${e.name}`;
    if (e.isDirectory()) walk(path.join(dir, e.name), rel, out);
    else out.push(rel);
  }
  return out;
}

function localSnapshot(): Snapshot {
  const files = new Map<string, string>();
  const hashes = new Map<string, string>();
  for (const rel of walk(inContent(""), "content")) {
    if (!/\.(json|mdx|md)$/.test(rel)) continue;
    const text = fs.readFileSync(inContent(rel), "utf8");
    files.set(rel, text);
    hashes.set(rel, blobHash(text));
  }
  const media = new Set(walk(inPublic("media"), "/media"));
  return { files, hashes, media, head: "local" };
}

function localCommit(changes: Change[]) {
  for (const c of changes) {
    const abs = onDisk(c.path);
    if ("delete" in c) {
      if (fs.existsSync(abs)) fs.rmSync(abs);
      continue;
    }
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, "bytes" in c ? c.bytes : c.text);
  }
}

// ───────────────────────── GitHub ─────────────────────────
type TreeEntry = { path: string; type: "blob" | "tree" | "commit"; sha: string; mode: string };

async function gh<T>(method: string, url: string, body?: unknown): Promise<T> {
  const { token, repo } = adminConfig();
  const res = await fetch(`https://api.github.com/repos/${repo}${url}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    const err = new Error(`GitHub ${method} ${url} → ${res.status}: ${detail.slice(0, 200)}`) as Error & { status: number };
    err.status = res.status;
    throw err;
  }
  return res.json() as Promise<T>;
}

/** Blob git không bao giờ đổi theo sha → nhớ lại để lần sau chỉ tải file mới sửa */
const BLOBS = new Map<string, string>();
const SNAPSHOTS = new Map<string, Snapshot>();

async function headCommit() {
  const { branch } = adminConfig();
  const ref = await gh<{ object: { sha: string } }>("GET", `/git/ref/heads/${branch}`);
  const commit = await gh<{ tree: { sha: string } }>("GET", `/git/commits/${ref.object.sha}`);
  return { commit: ref.object.sha, tree: commit.tree.sha };
}

async function githubSnapshot(): Promise<Snapshot> {
  const head = await headCommit();
  const cached = SNAPSHOTS.get(head.commit);
  if (cached) return cached;
  const { tree } = await gh<{ tree: TreeEntry[] }>("GET", `/git/trees/${head.tree}?recursive=1`);
  const files = new Map<string, string>();
  const hashes = new Map<string, string>();
  const media = new Set<string>();
  const wanted = tree.filter((e) => e.type === "blob" && e.path.startsWith("content/") && /\.(json|mdx|md)$/.test(e.path));
  await Promise.all(
    wanted.map(async (e) => {
      if (!BLOBS.has(e.sha)) {
        const b = await gh<{ content: string }>("GET", `/git/blobs/${e.sha}`);
        BLOBS.set(e.sha, Buffer.from(b.content, "base64").toString("utf8"));
      }
      files.set(e.path, BLOBS.get(e.sha)!);
      hashes.set(e.path, e.sha);
    }),
  );
  for (const e of tree) if (e.type === "blob" && e.path.startsWith("public/media/")) media.add(e.path.slice("public".length));
  const snap = { files, hashes, media, head: head.commit };
  SNAPSHOTS.clear();
  SNAPSHOTS.set(head.commit, snap);
  return snap;
}

async function githubCommit(changes: Change[], message: string, expected: Map<string, string | undefined>) {
  const { branch } = adminConfig();
  const blobs = await Promise.all(
    changes.map(async (c) => {
      if ("delete" in c) return { path: c.path, mode: "100644", type: "blob", sha: null };
      const content = "bytes" in c ? c.bytes.toString("base64") : Buffer.from(c.text, "utf8").toString("base64");
      const b = await gh<{ sha: string }>("POST", "/git/blobs", { content, encoding: "base64" });
      if ("text" in c) BLOBS.set(b.sha, c.text);
      return { path: c.path, mode: "100644", type: "blob", sha: b.sha };
    }),
  );
  // Thử lại khi có người khác vừa commit: chỉ được ghép nếu các file mình sửa không bị đổi
  for (let attempt = 0; attempt < 3; attempt++) {
    const snap = await githubSnapshot();
    for (const [file, hash] of expected) if (snap.hashes.get(file) !== hash) throw new ConflictError(file);
    const head = await headCommit();
    const tree = await gh<{ sha: string }>("POST", "/git/trees", { base_tree: head.tree, tree: blobs });
    const commit = await gh<{ sha: string }>("POST", "/git/commits", { message, tree: tree.sha, parents: [head.commit] });
    try {
      await gh("PATCH", `/git/refs/heads/${branch}`, { sha: commit.sha, force: false });
      return commit.sha;
    } catch (e) {
      if ((e as { status?: number }).status !== 422) throw e;
    }
  }
  throw new Error("GitHub đang bận (có thay đổi khác cùng lúc). Thử lưu lại sau vài giây.");
}

// ───────────────────────── Dùng chung ─────────────────────────

export async function getSnapshot(): Promise<Snapshot> {
  const { mode } = adminConfig();
  return mode === "github" ? githubSnapshot() : localSnapshot();
}

/**
 * Ghi các thay đổi. `expected`: mã băm mỗi file content/… lúc mở để sửa (undefined = file mới chưa tồn tại)
 * — nếu file đã bị đổi ở nơi khác thì báo xung đột thay vì ghi đè.
 */
export async function commitChanges(changes: Change[], message: string, expected = new Map<string, string | undefined>()) {
  const { mode } = adminConfig();
  changes.forEach(assertWritable);
  if (mode === "readonly") throw new Error("Chưa cấu hình GITHUB_TOKEN nên chưa lưu được.");
  if (mode === "local") {
    const snap = localSnapshot();
    for (const [file, hash] of expected) if (snap.hashes.get(file) !== hash) throw new ConflictError(file);
    localCommit(changes);
    return "local";
  }
  return githubCommit(changes, message, expected);
}
