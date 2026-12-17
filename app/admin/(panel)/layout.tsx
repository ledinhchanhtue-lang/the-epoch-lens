import { logout } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin/auth";
import { listEntries } from "@/lib/admin/catalog";
import { adminConfig, MODE_NOTE } from "@/lib/admin/config";
import { getSnapshot } from "@/lib/admin/repo";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const { mode } = adminConfig();
  let entries: ReturnType<typeof listEntries> = { products: [], stories: [] };
  let loadError = "";
  try {
    entries = listEntries(await getSnapshot());
  } catch (e) {
    loadError = (e as Error).message;
  }
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[17rem_1fr]">
      <aside className="border-b border-line bg-white lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <div>
            <p className="placard text-gold">The Epoch Lens</p>
            <p className="font-serif text-xl font-semibold">Quản trị</p>
          </div>
          <form action={logout}>
            <button className="text-xs text-muted underline-offset-2 hover:text-ivory hover:underline">Đăng xuất</button>
          </form>
        </div>
        <AdminNav products={entries.products} stories={entries.stories} />
      </aside>
      <div className="min-w-0">
        <p
          className={`px-5 py-2 text-sm lg:px-10 ${mode === "github" ? "bg-ok/10 text-ok" : mode === "local" ? "bg-gold-soft text-gold" : "bg-danger/10 text-danger"}`}
        >
          {MODE_NOTE[mode]}
        </p>
        {loadError && (
          <p role="alert" className="bg-danger/10 px-5 py-2 text-sm text-danger lg:px-10">
            Không đọc được nội dung: {loadError}
          </p>
        )}
        <main className="px-5 py-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
