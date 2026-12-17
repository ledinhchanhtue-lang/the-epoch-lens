# The Epoch Lens · Tí Hon Kể Chuyện

Website bán mô hình tí hon, diorama và đồ fidget — phong cách "Nghìn lẻ một đêm", màu chủ đạo violet.

## Chạy thử trên máy

```powershell
npm install
```

```powershell
npm run dev
```

Mở http://localhost:3000

## Lệnh

| Lệnh | Việc |
|---|---|
| `npm run dev` | Chạy bản phát triển |
| `npm run build` | Kiểm tra nội dung rồi build production |
| `npm run start` | Chạy bản đã build |
| `npm run lint` · `npm run typecheck` | Kiểm tra code |
| `npm run validate:content` | Kiểm tra file trong `content/` |
| `npm run placeholders` | Sinh lại ảnh mẫu SVG |

## Sửa nội dung

- Sản phẩm: `content/products/<slug>.mdx` — phần đầu (frontmatter) là thông tin, phần thân là *Lời tự sự của Người Kể Chuyện*.
- Câu chuyện: `content/stories/<slug>.mdx`
- Review: `content/reviews.json` · Danh mục: `content/categories.json` · Thông tin shop: `content/site.json`
- Ảnh/video đặt trong `public/media/…`, rồi trỏ đường dẫn `/media/…` trong nội dung.

Sau khi sửa, chạy `npm run validate:content`: nếu có lỗi, lệnh in ra file và trường bị sai.

## Cấu hình (`.env.local`)

Chép `.env.example` thành `.env.local` rồi điền. Khi chưa có webhook, đơn hàng chỉ được in ra log (chế độ demo). Thông tin ngân hàng do chủ shop tự điền.

Tài liệu: [`docs/SPEC.md`](docs/SPEC.md) · [`docs/BACKLOG.md`](docs/BACKLOG.md) · [`HANDOFF.md`](HANDOFF.md)
