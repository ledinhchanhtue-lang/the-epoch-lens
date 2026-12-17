"use server";

import matter from "gray-matter";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  clearLoginFails,
  clientIp,
  createSessionToken,
  loginBlockedFor,
  recordLoginFail,
  requireAdmin,
  safeEqual,
  SESSION_COOKIE,
} from "@/lib/admin/auth";
import { describeFile, normalize, serializeFile, validateChanges } from "@/lib/admin/catalog";
import { adminConfig } from "@/lib/admin/config";
import { commitChanges, ConflictError, getSnapshot, UPLOAD_EXT, type Change } from "@/lib/admin/repo";

export type ActionResult = { ok: true; hash?: string; path?: string; src?: string; note?: string } | { ok: false; error: string; problems?: string[] };

const fail = (error: string, problems?: string[]): ActionResult => ({ ok: false, error, problems });

function explain(e: unknown): ActionResult {
  if (e instanceof ConflictError) return fail(e.message);
  console.error("[admin]", e);
  return fail(`Không lưu được: ${(e as Error).message}`);
}

const savedNote = () =>
  adminConfig().mode === "github" ? "Đã lưu — web sẽ cập nhật sau khoảng 1–2 phút." : "Đã lưu vào thư mục dự án (chế độ thử trên máy).";

// ───────────────────────── Đăng nhập ─────────────────────────

export async function login(_prev: { error?: string } | undefined, form: FormData): Promise<{ error?: string }> {
  const { password } = adminConfig();
  if (!password) return { error: "Chưa đặt mật khẩu quản trị (ADMIN_PASSWORD)." };
  const ip = await clientIp();
  const wait = loginBlockedFor(ip);
  if (wait) return { error: `Sai mật khẩu quá nhiều lần. Thử lại sau ${wait} phút.` };
  const input = String(form.get("password") ?? "");
  if (!safeEqual(input, password)) {
    recordLoginFail(ip);
    return { error: "Sai mật khẩu." };
  }
  clearLoginFails(ip);
  const token = createSessionToken();
  (await cookies()).set(SESSION_COOKIE, token.value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: token.maxAge,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete({ name: SESSION_COOKIE, path: "/admin" });
  redirect("/admin/login");
}

// ───────────────────────── Lưu một file ─────────────────────────

export async function saveFile(input: { path: string; data: unknown; body: string; hash: string | null }): Promise<ActionResult> {
  await requireAdmin();
  const def = describeFile(String(input.path));
  if (!def) return fail("File này không sửa được trong trang quản trị.");
  let text: string;
  try {
    text = serializeFile(def, input.data, typeof input.body === "string" ? input.body : "");
  } catch (e) {
    return fail(`Dữ liệu không hợp lệ: ${(e as Error).message}`);
  }
  try {
    const snap = await getSnapshot();
    const current = snap.hashes.get(def.path);
    if ((input.hash ?? undefined) !== current) return fail(new ConflictError(def.path).message);
    if (snap.files.get(def.path) === text) return { ok: true, hash: current, note: "Không có gì thay đổi." };
    const changes: Change[] = [{ path: def.path, text }];
    const all = validateChanges(snap, changes);
    // Lỗi của chính file đang sửa kéo theo lỗi dây chuyền ở file khác → chỉ hiện lỗi của file này trước
    const own = all.filter((x) => x.startsWith(`${def.path} → `));
    const problems = own.length ? own : all;
    if (problems.length) return fail("Chưa lưu: còn lỗi cần sửa.", problems);
    await commitChanges(changes, `Admin: sửa ${def.title} (${def.path})`, new Map([[def.path, current]]));
    revalidatePath("/admin", "layout");
    const after = await getSnapshot();
    return { ok: true, hash: after.hashes.get(def.path), note: savedNote() };
  } catch (e) {
    return explain(e);
  }
}

// ───────────────────────── Thêm / xoá sản phẩm, câu chuyện ─────────────────────────

export async function createEntry(input: { type: "product" | "story"; slug: string; name: string; copyFrom: string }): Promise<ActionResult> {
  await requireAdmin();
  const slug = String(input.slug).trim();
  const name = String(input.name).trim();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return fail("Đường dẫn chỉ gồm chữ thường không dấu, số và dấu gạch ngang (vd: chiec-den-long).");
  if (!name) return fail("Hãy nhập tên.");
  const dir = input.type === "product" ? "products" : "stories";
  const target = `content/${dir}/${slug}.mdx`;
  const source = `content/${dir}/${String(input.copyFrom)}.mdx`;
  try {
    const snap = await getSnapshot();
    if (snap.files.has(target)) return fail("Đường dẫn này đã có. Chọn đường dẫn khác.");
    const raw = snap.files.get(source);
    if (!raw) return fail("Không tìm thấy mục để sao chép.");
    const { data } = matter(raw, {});
    const fm = normalize(data) as Record<string, unknown>;
    if (input.type === "product") Object.assign(fm, { name, sample: false, featured: false });
    else Object.assign(fm, { title: name, sample: false, storyOfMonth: false, publishedAt: new Date().toISOString().slice(0, 10) });
    const body = input.type === "product" ? "Viết Lời tự sự của Người Kể Chuyện ở đây." : "Viết nội dung câu chuyện ở đây.";
    const def = describeFile(target)!;
    const changes: Change[] = [{ path: target, text: serializeFile(def, fm, body) }];
    const problems = validateChanges(snap, changes);
    if (problems.length) return fail("Chưa tạo được: còn lỗi.", problems);
    await commitChanges(changes, `Admin: thêm ${input.type === "product" ? "sản phẩm" : "câu chuyện"} ${name}`, new Map([[target, undefined]]));
    revalidatePath("/admin", "layout");
    return { ok: true, path: target, note: savedNote() };
  } catch (e) {
    return explain(e);
  }
}

export async function deleteEntry(input: { path: string; hash: string | null }): Promise<ActionResult> {
  await requireAdmin();
  const def = describeFile(String(input.path));
  if (!def?.entry || def.lang !== "vi") return fail("Chỉ xoá được sản phẩm hoặc câu chuyện (bản tiếng Việt).");
  try {
    const snap = await getSnapshot();
    if ((input.hash ?? undefined) !== snap.hashes.get(def.path)) return fail(new ConflictError(def.path).message);
    const changes: Change[] = [{ path: def.path, delete: true }];
    if (def.counterpart && snap.files.has(def.counterpart)) changes.push({ path: def.counterpart, delete: true });
    const problems = validateChanges(snap, changes);
    if (problems.length)
      return fail("Chưa xoá được: mục này đang được nơi khác nhắc tới. Bỏ các liên kết dưới đây trước rồi xoá lại.", problems);
    const expected = new Map(changes.map((c) => [c.path, snap.hashes.get(c.path)]));
    await commitChanges(changes, `Admin: xoá ${def.entry.type === "product" ? "sản phẩm" : "câu chuyện"} ${def.entry.slug}`, expected);
    revalidatePath("/admin", "layout");
    return { ok: true, note: savedNote() };
  } catch (e) {
    return explain(e);
  }
}

// ───────────────────────── Tải ảnh lên ─────────────────────────

const MAX_UPLOAD = 4 * 1024 * 1024;

export async function uploadMedia(form: FormData): Promise<ActionResult> {
  await requireAdmin();
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return fail("Chưa chọn file.");
  if (file.size > MAX_UPLOAD) return fail("Ảnh lớn hơn 4 MB. Hãy nén ảnh (vd: squoosh.app) rồi tải lại.");
  const ext = (file.name.split(".").pop() ?? "").toLowerCase();
  if (!(UPLOAD_EXT as readonly string[]).includes(ext) || !/^(image|video)\//.test(file.type) || file.type === "image/svg+xml")
    return fail(`Chỉ nhận ảnh/video: ${UPLOAD_EXT.join(", ")}.`);
  const base =
    file.name
      .replace(/\.[^.]+$/, "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/đ/gi, "d")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "anh";
  const name = `${base}-${Date.now().toString(36)}.${ext}`;
  try {
    await commitChanges([{ path: `public/media/uploads/${name}`, bytes: Buffer.from(await file.arrayBuffer()) }], `Admin: tải ảnh ${name}`);
    revalidatePath("/admin", "layout");
    return { ok: true, src: `/media/uploads/${name}`, note: adminConfig().mode === "github" ? "Ảnh đã tải lên. Ảnh hiện trên web sau khi web cập nhật (1–2 phút)." : "Ảnh đã lưu." };
  } catch (e) {
    return explain(e);
  }
}
