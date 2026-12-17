# HANDOFF — Website The Epoch Lens · Tí Hon Kể Chuyện

**Cập nhật:** 17/12/2026 · **Máy thực hiện:** DESKTOP-R6CC9MQ / admin (không phải lap1)

## Tiến độ theo quy trình

| Bước | Trạng thái | Ghi chú |
|---|---|---|
| 1. Nghiên cứu | ✅ Xong | Chủ dự án cung cấp: phân tích ToysUncle.art |
| 2. Kế hoạch tổng quát | ✅ Xong | Chủ dự án cung cấp: kế hoạch thiết kế + định vị thương hiệu + mockup |
| 3. Spec cho coding agent | ✅ Đã duyệt 17/12/2026 | [`docs/SPEC.md`](docs/SPEC.md) v1.0 — §7 đã ghi đổi hướng màu |
| 4. Backlog | ✅ Đã duyệt 17/12/2026 | [`docs/BACKLOG.md`](docs/BACKLOG.md) |
| 5. Build | 🟢 Bản chạy được | Chủ dự án yêu cầu "triển khai nhanh, chỉ cần có web" → build một lượt Phần 0–4, không dừng duyệt từng phần |

## Đổi hướng trong lúc build (theo yêu cầu chủ dự án)
- **Màu chủ đạo violet** + **phong cách Nghìn lẻ một đêm**: trời đêm tím, vàng đèn lồng, vòm cửa cung điện, sao 8 cánh, trăng lưỡi liềm. Chi tiết token ở SPEC §7 và `app/globals.css`.
- Font hiển thị đổi từ Barlow Condensed sang Cormorant Garamond in hoa.

## Đã có
| Trang / phần | Đường dẫn | Ghi chú |
|---|---|---|
| Trang chủ | `/` | Ticker, hero vòm + trăng + sao, đàn piano "người tàng hình" (tự chơi, chạm để chơi có tiếng), 3 dòng sản phẩm, Câu chuyện của tháng, tab Sẵn hàng/Đặt trước, review có ảnh |
| Cửa hàng | `/cua-hang`, `/cua-hang/[danh-muc]` | Lọc dòng / trạng thái / giá / có tuỳ biến, sắp xếp; bộ lọc lưu trên URL |
| Sản phẩm | `/san-pham/[slug]` | Gallery + lightbox (vuốt, phím mũi tên, phóng to), chọn tuỳ biến có giá cộng thêm, đặt cọc, Lời tự sự, Hành trình chế tác, bối cảnh lịch sử, review, liên quan |
| Giỏ / Đặt hàng | `/gio-hang`, `/thanh-toan`, `/thanh-toan/thanh-cong` | Giỏ lưu localStorage; COD hoặc chuyển khoản (đơn có hàng đặt trước bắt buộc chuyển khoản); trang thành công hiện mã VietQR nếu đã cấu hình ngân hàng |
| API | `POST /api/orders`, `POST /api/contact` | Server tính lại giá, chống gửi trùng (idempotency key), giới hạn tần suất, bẫy bot |
| Câu chuyện | `/cau-chuyen`, `/cau-chuyen/[slug]` | |
| Về chúng tôi, Liên hệ | `/ve-chung-toi`, `/lien-he` | Form liên hệ có chủ đề "Đặt làm riêng" |
| Chính sách | `/chinh-sach/{van-chuyen,doi-tra,dat-truoc,bao-mat}` | **Nội dung tạm** — chủ shop phải duyệt |
| Tìm kiếm | `/tim-kiem` | Không phân biệt dấu |

**Đã kiểm tra:** `npm run build` (31 trang, có validate nội dung), `npm run lint`, `npm run typecheck` đều sạch. Đã gọi thử API đặt hàng trên server production: giá, phí ship, tiền cọc, chặn hàng hết, chặn COD cho hàng đặt trước, chống gửi trùng đều đúng.
**Đã soát giao diện (17/12/2026, browser pane của app, có sự đồng ý của chủ dự án):** máy tính (1024px) và giả lập điện thoại (375px). Đặt thử 1 đơn qua giao diện ở chế độ demo → ra mã đơn, giỏ được xoá. Không có lỗi console. Đã sửa: trăng đè tiêu đề (chuyển lên giữa đỉnh vòm), nhãn ảnh mẫu đè tên danh mục, nút chat che link chân trang, logo chân trang xuống dòng, nhãn Pre-order tràn trên thẻ, viền ô nhập quá mờ (nâng lên ≥3:1), tiêu đề mục bị gộp với đoạn văn trong trang chính sách.
**Chưa kiểm tra:** điện thoại thật (iOS Safari: âm thanh đàn piano, cuộn trong lightbox).

## Chế độ demo
- Chưa có `ORDER_WEBHOOK_URL` / `CONTACT_WEBHOOK_URL` → đơn và lời nhắn **chỉ in ra log server**, trang thành công ghi rõ "Bản demo".
- Chưa có `BANK_ID`, `BANK_ACCOUNT_NO`, `BANK_ACCOUNT_NAME` → trang thành công không hiện QR, chỉ báo "shop sẽ gửi thông tin tài khoản".
- Toàn bộ 8 sản phẩm, 3 câu chuyện, 9 review là **dữ liệu mẫu** (`sample: true`, có nhãn "Mẫu"); ảnh là placeholder SVG sinh bởi `npm run placeholders`.

## Còn lại
1. **Chủ dự án:** ảnh/video thật, nội dung sản phẩm thật (thay file trong `content/`), duyệt 4 trang chính sách, các việc `C-xx` trong Backlog.
2. **Chủ dự án:** tạo Google Sheet + Apps Script nhận đơn (B-305) → điền `ORDER_WEBHOOK_URL`; điền thông tin ngân hàng vào `.env.local` / Vercel.
3. **Chủ dự án:** đăng nhập Vercel để deploy (agent không đăng nhập hộ).
4. Agent: kiểm tra giao diện trên trình duyệt + mobile; kiểm tra định dạng URL VietQR bằng app ngân hàng thật; danh sách 34 tỉnh/thành (`lib/format.ts`) cần đối chiếu lại.
5. Agent: SEO (sitemap, robots, OG image, JSON-LD), GA4 + Meta Pixel, test tự động; chatbot (Phase 2).

## Ghi chú cho agent sau
- Môi trường máy này: Node.js v24.15.0, npm 11.12.1, git 2.54.0; không có pnpm → dùng npm.
- Next.js 16.5 — đọc `node_modules/next/dist/docs/` trước khi viết code (AGENTS.md). Đã tắt `cacheComponents`; trang động dùng `dynamicParams = false` + `generateStaticParams`.
- Nội dung là file (`content/*.json`, `content/products|stories/*.mdx`), kiểm tra bằng zod; nội dung sai → `npm run validate:content` liệt kê file → trường lỗi, và build dừng.
- Giỏ hàng lưu localStorage khoá `tel-cart-v1`; đơn vừa đặt lưu sessionStorage `tel-last-order`.
- Giới hạn tần suất API đang lưu trong bộ nhớ (mỗi instance serverless riêng) — đủ cho shop nhỏ.
- Khi test API bằng `curl` trong Git Bash trên Windows, tiếng Việt bị gửi sai mã hoá → dùng script node/tsx thay vì curl.
- n8n chỉ chạy local trên lap1 → không dùng làm endpoint nhận đơn công khai.
- Không tạo file trên Google Drive (connector gắn sai tài khoản).
- Số tài khoản ngân hàng: chủ dự án tự điền vào `.env.local`, agent không nhập.
- Git đã `init` (nhánh `main`) nhưng **chưa commit**.
