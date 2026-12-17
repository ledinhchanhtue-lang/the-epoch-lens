import type { Metadata } from "next";
import { NewEntryForm } from "@/components/admin/NewEntryForm";
import { requireAdmin } from "@/lib/admin/auth";
import { listEntries } from "@/lib/admin/catalog";
import { getSnapshot } from "@/lib/admin/repo";

export const metadata: Metadata = { title: "Thêm mới" };

export default async function NewEntryPage({ searchParams }: PageProps<"/admin/new">) {
  await requireAdmin();
  const type = (await searchParams).type === "story" ? "story" : "product";
  const entries = listEntries(await getSnapshot());
  const list = (type === "product" ? entries.products : entries.stories).map((e) => ({
    slug: e.path.split("/").pop()!.replace(/\.mdx$/, ""),
    name: e.name,
  }));
  return (
    <div className="max-w-2xl">
      <h1 className="display text-4xl">{type === "product" ? "Thêm sản phẩm" : "Thêm câu chuyện"}</h1>
      <p className="mt-3 text-muted">
        Mục mới được tạo bằng cách sao chép một {type === "product" ? "sản phẩm" : "câu chuyện"} có sẵn (giữ ảnh, giá, tuỳ chọn…), sau đó
        bạn sửa lại từng ô. Bản tiếng Anh tạo sau ở tab English.
      </p>
      <NewEntryForm key={type} type={type} entries={list} />
    </div>
  );
}
