import { ContentError, loadContent } from "../lib/content/load";

try {
  const { vi, en } = loadContent();
  const samples = vi.products.filter((p) => p.sample).length;
  const translated = en.products.filter((p, i) => p.name !== vi.products[i].name).length;
  console.log(
    `✔ Nội dung hợp lệ: ${vi.products.length} sản phẩm (${samples} mẫu, ${translated} có bản tiếng Anh), ` +
      `${vi.stories.length} câu chuyện, ${vi.reviews.length} review, ${vi.categories.length} danh mục.`,
  );
} catch (e) {
  if (e instanceof ContentError) {
    console.error(e.message);
    process.exit(1);
  }
  throw e;
}
