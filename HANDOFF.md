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
- **Hai giao diện:** Đêm (tím tối, mặc định) và Ngày (nền ngọc trai oải hương, chữ tím than, vàng đồng). Nút mặt trăng/mặt trời trên header; lựa chọn lưu ở localStorage `tel-theme`, không nháy màu khi tải trang. Hero trời đêm, ảnh danh mục và lightbox luôn giữ tông tối (`data-theme="dark"`).
- **Song ngữ Việt / Anh:** tiếng Việt ở đường dẫn gọn (`/cua-hang`), tiếng Anh ở `/en/...` (cùng slug). Nút VI | EN trên header. Review giữ nguyên tiếng Việt (có ghi chú trên bản Anh).
- **Mọi chữ trên web nằm trong `content/`** (không còn chữ cứng trong code) — để trang /admin sửa được hết.
- **Họa tiết kể chuyện:** bầu trời sao + mây cuộn phủ nền (2 lớp, lớp lấp lánh có tắt khi giảm chuyển động), đèn lồng treo đung đưa, banner vòm cửa có lưới hoa văn ở đầu mỗi trang (`components/decor/PageHead.tsx`), dải phân cách đèn thần, đường chân trời cung điện + đèn trời bay + thảm bay phía trên chân trang (`components/decor/PalaceSkyline.tsx`).
- **Trang quản trị `/admin`** (tiếng Việt, đăng nhập bằng mật khẩu): sửa mọi nội dung trong `content/` bằng form tự sinh từ schema, cả bản tiếng Anh (hiện câu tiếng Việt dưới mỗi ô), tải ảnh, thêm/xoá sản phẩm & câu chuyện, **logo / logo giao diện Ngày / favicon / ảnh chia sẻ link**. Bấm Lưu = kiểm tra toàn bộ nội dung → commit qua GitHub API → Vercel tự deploy. Chi tiết: [`docs/ADMIN.md`](docs/ADMIN.md).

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

## Bản đang chạy
- **Web:** https://the-epoch-lens.vercel.app (Vercel, tài khoản `ledinhchanhtue-5572`, project `the-epoch-lens`)
- **Mã nguồn:** https://github.com/ledinhchanhtue-lang/the-epoch-lens (riêng tư, nhánh `main`). Vercel đã nối với repo: mỗi lần push lên `main` → tự build & deploy (~1–2 phút).
- Đã kiểm tra trên bản Vercel: `/`, `/en`, `/cua-hang`, `/en/san-pham/nguoi-tang-hinh` trả 200; `/vi/lien-he` chuyển về `/lien-he`; đường dẫn lạ trả 404 có khung web.

## Cấu trúc nội dung (`content/`)
| File | Nội dung |
|---|---|
| `settings.json` | Tên shop, logo, favicon, ảnh chia sẻ link, hotline, email, Zalo/Messenger, mạng xã hội, phí ship, mức miễn phí ship |
| `text/vi.json`, `text/en.json` | Câu chữ từng trang: trang chủ, ticker, chân trang, tiêu đề các trang, Về chúng tôi, 4 trang chính sách (Markdown, có `{phi_ship}` `{mien_phi_tu}` `{hotline}` `{email}`) |
| `ui/vi.json`, `ui/en.json` | Nhãn giao diện: menu, nút, thông báo lỗi, biểu mẫu (giữ nguyên `{biến}`; bản en phải đủ khoá như bản vi) |
| `categories.json` + `en/categories.json` | 3 dòng sản phẩm + bản dịch |
| `products/*.mdx` + `en/products/*.mdx` | Sản phẩm (bản en chỉ chứa phần chữ: tên, mô tả, thông số, nhãn tuỳ chọn, hành trình…) |
| `stories/*.mdx` + `en/stories/*.mdx` | Câu chuyện + bản dịch |
| `reviews.json` | Đánh giá (một ngôn ngữ) |

Đơn hàng luôn tính giá và ghi theo dữ liệu tiếng Việt (giá trị tuỳ chọn = nhãn tiếng Việt), kèm trường `language`.

## Chế độ demo
- Chưa có `ORDER_WEBHOOK_URL` / `CONTACT_WEBHOOK_URL` → đơn và lời nhắn **chỉ in ra log server**, trang thành công ghi rõ "Bản demo".
- Chưa có `BANK_ID`, `BANK_ACCOUNT_NO`, `BANK_ACCOUNT_NAME` → trang thành công không hiện QR, chỉ báo "shop sẽ gửi thông tin tài khoản".
- Toàn bộ 8 sản phẩm, 3 câu chuyện, 9 review là **dữ liệu mẫu** (`sample: true`, có nhãn "Mẫu"); ảnh là placeholder SVG sinh bởi `npm run placeholders`.

## Còn lại
1. **Chủ dự án:** ảnh/video thật, nội dung sản phẩm thật (thay file trong `content/`), duyệt 4 trang chính sách, các việc `C-xx` trong Backlog.
2. **Chủ dự án:** tạo Google Sheet + Apps Script nhận đơn (B-305) → điền `ORDER_WEBHOOK_URL`; điền thông tin ngân hàng vào `.env.local` / Vercel.
3. **Chủ dự án:** bật trang `/admin` — tạo GitHub fine-grained token (chỉ repo này, Contents read/write) rồi tự đặt trên Vercel `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `GITHUB_TOKEN` → Redeploy. Hướng dẫn từng bước: [`docs/ADMIN.md`](docs/ADMIN.md). Agent không nhập mật khẩu/token.
4. Agent: soát giao diện Ngày trên điện thoại; kiểm tra định dạng URL VietQR bằng app ngân hàng thật; danh sách 34 tỉnh/thành (`lib/format.ts`) cần đối chiếu lại.
5. Agent: SEO (sitemap, robots, OG image, JSON-LD), GA4 + Meta Pixel, test tự động; chatbot (Phase 2).

## Ghi chú cho agent sau
- Môi trường máy này: Node.js v24.15.0, npm 11.12.1, git 2.54.0; không có pnpm → dùng npm.
- Next.js 16.5 — đọc `node_modules/next/dist/docs/` trước khi viết code (AGENTS.md). Đã tắt `cacheComponents`; trang động dùng `dynamicParams = false` + `generateStaticParams`.
- Đa ngôn ngữ: trang nằm trong `app/[lang]/`; `proxy.ts` (middleware của Next 16) rewrite `/x` → `/vi/x`, redirect `/vi/x` → `/x`, bỏ qua `/api`, `/admin`, `/media`. Đường dẫn lạ đi vào `app/[lang]/[...rest]` → 404 có khung. Server component lấy chữ qua `getI18n(lang)` / `getText(lang)`; client component qua `useI18n()`.
- Giao diện sáng/tối: biến `--color-*` khai báo lại dưới `[data-theme="light"]` / `[data-theme="dark"]` trong `app/globals.css`; script chống nháy trong `<head>` (`components/ui/InlineScript.tsx`).
- Nội dung là file (`content/`, xem bảng trên), kiểm tra bằng zod; bản dịch en được kiểm tra khớp với bản vi (số ảnh, id tuỳ chọn, số lựa chọn, số bước hành trình); nội dung sai → `npm run validate:content` liệt kê file → trường lỗi, và build dừng.
- Giỏ hàng lưu localStorage khoá `tel-cart-v1`; đơn vừa đặt lưu sessionStorage `tel-last-order`.
- Giới hạn tần suất API đang lưu trong bộ nhớ (mỗi instance serverless riêng) — đủ cho shop nhỏ.
- Khi test API bằng `curl` trong Git Bash trên Windows, tiếng Việt bị gửi sai mã hoá → dùng script node/tsx thay vì curl.
- n8n chỉ chạy local trên lap1 → không dùng làm endpoint nhận đơn công khai.
- Không tạo file trên Google Drive (connector gắn sai tài khoản).
- Số tài khoản ngân hàng: chủ dự án tự điền vào `.env.local`, agent không nhập.
- Admin: `app/admin/` có root layout riêng (không qua `[lang]`, proxy bỏ qua `/admin`). Server Action nào cũng tự gọi `requireAdmin()`. Ghi file chỉ trong danh sách cho phép (`lib/admin/repo.ts`). Không có `GITHUB_TOKEN` mà chạy trên máy → ghi thẳng vào thư mục dự án; trên Vercel → chỉ xem. Khi test admin trên máy phải hoàn tác `content/` và `public/media/uploads/` trước khi commit.
- Thêm trường nội dung mới: khai báo trong `lib/content/schema.ts` (+ nhãn ở `components/admin/labels.ts`; trường là đường dẫn ảnh thì thêm vào `MEDIA_KEYS` và vào kiểm tra `need()` trong `lib/content/load.ts`).
- Git: remote `origin` = repo GitHub riêng tư ở trên; tác giả commit cục bộ `ledinhchanhtue`. `.env*` và `.vercel` đã nằm trong `.gitignore`.
