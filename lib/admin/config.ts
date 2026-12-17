/**
 * Cấu hình trang /admin — đọc từ biến môi trường (đặt trên Vercel: Project → Settings → Environment Variables).
 *
 *   ADMIN_PASSWORD        mật khẩu đăng nhập /admin (bắt buộc)
 *   ADMIN_SESSION_SECRET  chuỗi bí mật ký phiên đăng nhập (tuỳ chọn; mặc định dẫn xuất từ mật khẩu)
 *   GITHUB_TOKEN          fine-grained token, chỉ repo này, quyền Contents: Read and write
 *   GITHUB_REPO           "chủ/tên-repo" (mặc định ledinhchanhtue-lang/the-epoch-lens)
 *   GITHUB_BRANCH         nhánh web deploy từ đó (mặc định main)
 */

export type AdminMode =
  /** Lưu = commit lên GitHub → Vercel tự build lại */
  | "github"
  /** Chạy trên máy (npm run dev) không có token: ghi thẳng vào thư mục dự án */
  | "local"
  /** Đang chạy trên Vercel nhưng thiếu GITHUB_TOKEN: chỉ xem, không lưu được */
  | "readonly";

export function adminConfig() {
  const password = process.env.ADMIN_PASSWORD ?? "";
  const token = process.env.GITHUB_TOKEN ?? "";
  const mode: AdminMode = token ? "github" : process.env.VERCEL ? "readonly" : "local";
  return {
    password,
    sessionSecret: process.env.ADMIN_SESSION_SECRET || (password ? `tel-admin:${password}` : ""),
    token,
    repo: process.env.GITHUB_REPO || "ledinhchanhtue-lang/the-epoch-lens",
    branch: process.env.GITHUB_BRANCH || "main",
    mode,
  };
}

export const MODE_NOTE: Record<AdminMode, string> = {
  github: "Bấm Lưu → thay đổi được ghi lên GitHub, web tự cập nhật sau khoảng 1–2 phút.",
  local: "Chế độ thử trên máy: đang lưu vào thư mục dự án, KHÔNG lên web.",
  readonly: "Chưa cấu hình GITHUB_TOKEN trên Vercel — chỉ xem được, chưa lưu được. Xem hướng dẫn trong docs/ADMIN.md.",
};
