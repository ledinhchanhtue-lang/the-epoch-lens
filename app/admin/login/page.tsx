import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { isAdmin } from "@/lib/admin/auth";
import { adminConfig } from "@/lib/admin/config";

export const metadata: Metadata = { title: "Đăng nhập" };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  const { password } = adminConfig();
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="w-full max-w-sm border border-line bg-white p-8 shadow-sm">
        <p className="placard text-gold">The Epoch Lens</p>
        <h1 className="display mt-2 text-3xl">Quản trị nội dung</h1>
        {password ? (
          <LoginForm />
        ) : (
          <p className="mt-6 text-sm text-danger">
            Chưa đặt mật khẩu quản trị. Thêm biến môi trường <code>ADMIN_PASSWORD</code> (trên Vercel: Settings → Environment
            Variables) rồi deploy lại.
          </p>
        )}
      </div>
    </main>
  );
}
