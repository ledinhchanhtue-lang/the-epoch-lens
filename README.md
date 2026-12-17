# The Epoch Lens · Tí Hon Kể Chuyện

Website bán mô hình tí hon, diorama và đồ fidget — phong cách "Nghìn lẻ một đêm", màu chủ đạo violet. Hai giao diện Đêm / Ngày, song ngữ Việt / Anh.

Bản chạy: https://the-epoch-lens.vercel.app — mỗi lần push lên `main`, Vercel tự deploy.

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

> Chủ shop sửa nội dung qua trang **`/admin`** — xem [`docs/ADMIN.md`](docs/ADMIN.md). Phần dưới dành cho người sửa trực tiếp file.

Mọi chữ trên web nằm trong `content/` (xem bảng trong [`HANDOFF.md`](HANDOFF.md)):

- Thông tin shop, phí ship: `content/settings.json`
- Câu chữ từng trang + chính sách: `content/text/vi.json`, `content/text/en.json`
- Nhãn nút, thông báo: `content/ui/vi.json`, `content/ui/en.json`
- Sản phẩm: `content/products/<slug>.mdx` (bản Anh: `content/en/products/<slug>.mdx`) — phần đầu là thông tin, phần thân là *Lời tự sự của Người Kể Chuyện*.
- Câu chuyện: `content/stories/<slug>.mdx` (+ `content/en/stories/`) · Danh mục: `content/categories.json` (+ `content/en/categories.json`) · Review: `content/reviews.json`
- Ảnh/video đặt trong `public/media/…`, rồi trỏ đường dẫn `/media/…` trong nội dung.

Sau khi sửa, chạy `npm run validate:content`: nếu có lỗi, lệnh in ra file và trường bị sai.

## Cấu hình (`.env.local`)

Chép `.env.example` thành `.env.local` rồi điền. Khi chưa có webhook, đơn hàng chỉ được in ra log (chế độ demo). Thông tin ngân hàng do chủ shop tự điền.

Tài liệu: [`docs/SPEC.md`](docs/SPEC.md) · [`docs/BACKLOG.md`](docs/BACKLOG.md) · [`HANDOFF.md`](HANDOFF.md)
