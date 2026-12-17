import { ContentError, loadContent } from "../lib/content/load";

try {
  const c = loadContent();
  const samples = c.products.filter((p) => p.sample).length;
  console.log(
    `✔ Nội dung hợp lệ: ${c.products.length} sản phẩm (${samples} mẫu), ${c.stories.length} câu chuyện, ` +
      `${c.reviews.length} review, ${c.categories.length} danh mục.`,
  );
} catch (e) {
  if (e instanceof ContentError) {
    console.error(e.message);
    process.exit(1);
  }
  throw e;
}
