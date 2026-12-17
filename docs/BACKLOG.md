# BACKLOG — Website "The Epoch Lens · Tí Hon Kể Chuyện"

> **Trạng thái:** v0.1 — **chờ duyệt** · Ngày: 17/12/2026
> **Dựa trên:** [`docs/SPEC.md`](SPEC.md) v1.0 (đã duyệt 17/12/2026, dùng toàn bộ giá trị mặc định ở mục 11).
> **Mặc định bổ sung áp dụng:** Analytics = GA4 + Meta Pixel (Spec §8 để mở, chọn theo hướng chạy quảng cáo Facebook).

## Cách đọc

- **Ưu tiên:** `P0` bắt buộc cho MVP · `P1` nên có · `P2` có thì tốt (cắt được nếu gấp).
- **Cỡ:** `S` ≈ vài giờ · `M` ≈ nửa đến 1 ngày · `L` ≈ 1–2 ngày (thời gian agent làm, chưa tính vòng duyệt).
- **Mã:** `B-xxx` việc build · `C-xx` việc cần chủ dự án cung cấp · `P2-xx` để sau MVP.
- Mỗi **Phần** kết thúc bằng một bản demo chạy local → cập nhật `HANDOFF.md` → **dừng chờ duyệt** rồi mới sang Phần tiếp theo.

## Lộ trình tổng

| Phần | Mục tiêu | Demo cuối phần | Số việc | Cần từ bạn trước khi bắt đầu |
|---|---|---|---|---|
| **0** | Nền móng | Khung web chạy local: header, footer, ticker, dữ liệu mẫu, trang styleguide | 6 | — |
| **1** | Trang chủ | Trang chủ khớp mockup + mini piano bấm được | 8 | — |
| **2** | Cửa hàng & Sản phẩm | Lọc sản phẩm; product page đủ lớp kể chuyện, lightbox, tuỳ biến | 11 | C-01 (nên có) |
| **3** | Giỏ hàng & Đặt hàng | Đặt đơn thử → đơn vào Google Sheet + email báo shop + trang VietQR | 7 | C-03, C-04, C-10 |
| **4** | Nội dung & trang phụ | Câu chuyện, Về chúng tôi, Liên hệ, Chính sách, Tìm kiếm | 7 | C-06 (nên có) |
| **5** | Hoàn thiện & ra mắt | Đạt tiêu chí nghiệm thu Spec §10, bản preview trên Vercel | 8 | C-11, C-12 |

Thứ tự phụ thuộc: `0 → 1 → 2 → 3`, `0 → 4` (Phần 4 có thể làm trước Phần 3 nếu C-03/C-04/C-10 chưa sẵn), `5` làm cuối.

## Definition of Done — áp dụng cho mọi hạng mục

- `typecheck`, `lint`, `build` không lỗi; console trình duyệt không lỗi.
- Hiển thị đúng ở 375px, 768px, 1440px.
- Dùng được hoàn toàn bằng bàn phím; tôn trọng `prefers-reduced-motion`.
- Tiếng Việt hiển thị đúng dấu.
- Không có khoá bí mật trong code: dùng `.env.local`, luôn cập nhật `.env.example`.

---

## Phần 0 — Nền móng

| ID | Hạng mục | Ưu tiên | Cỡ | Phụ thuộc | Xong khi |
|---|---|---|---|---|---|
| B-001 | Khởi tạo dự án: git, Next.js (App Router, TypeScript), Tailwind, ESLint/Prettier, cấu trúc thư mục theo Spec §8, `.env.example`, `README.md` | P0 | S | — | `npm run dev` chạy; có đủ `app/ components/ content/ lib/ public/media/` |
| B-002 | Design tokens: màu, 3 font có subset tiếng Việt, thang cỡ chữ, khoảng cách, thời lượng chuyển động. Trang nội bộ `/styleguide` để soát | P0 | S | B-001 | Styleguide hiện đủ token; chuỗi thử dấu tiếng Việt đúng ở cả 3 font |
| B-003 | Schema content (zod) cho Product, Story, Review, Category, Site + loader đọc MDX/JSON | P0 | M | B-001 | Content sai schema → build fail, thông báo chỉ rõ file và field |
| B-004 | Dữ liệu mẫu: `categories.json`, `site.json`, 6–9 sản phẩm MẪU (2–3 mỗi dòng; đủ 3 trạng thái ready/preorder/soldout; có và không có tuỳ biến), 3 câu chuyện, 8–10 review; ảnh placeholder | P0 | M | B-003 | Mọi trang có đủ dữ liệu để demo; sản phẩm mẫu hiện nhãn "MẪU" |
| B-005 | Layout chung: Header sticky (trong suốt → nền mờ khi cuộn), menu mobile toàn màn hình, Footer, nút liên hệ nổi (Zalo/Messenger, link tạm) | P0 | M | B-002 | Đúng Spec §5.1; menu mobile đóng bằng Esc và giữ focus |
| B-006 | Ticker tape dưới header: chạy chậm, dừng khi hover/focus, bấm → sản phẩm; reduced-motion: đứng yên + đổi câu bằng fade | P0 | S | B-004, B-005 | Đúng Spec §5.1 |

**Ảnh placeholder (B-004):** khối gradient tối kèm nhãn "ẢNH MẪU" + tên sản phẩm, không tải gì từ ngoài. Hero và 2 thẻ Fidget/Military có thể cắt tạm từ mockup. **Không** dùng ảnh diorama Bakhmut / cổng thành kiểu Thiên An Môn ở trang chủ (theo Spec §12).

---

## Phần 1 — Trang chủ

| ID | Hạng mục | Ưu tiên | Cỡ | Phụ thuộc | Xong khi |
|---|---|---|---|---|---|
| B-101 | `ProductCard`: ảnh, badge `READY TO SHIP` / `PRE-ORDER · T{tháng}`, tên, hook, giá; hover → ảnh thứ hai | P0 | M | B-004 | Dùng chung cho trang chủ, cửa hàng, bài viết |
| B-102 | Hero: video loop tắt tiếng + poster, overlay gradient, headline, CTA → `/cua-hang`; mobile dùng ảnh/video nhẹ | P0 | M | B-005 | Chữ đọc rõ ở mọi khung hình; không tự phát khi reduced-motion |
| B-103 | 3 thẻ danh mục + subtitle "linh hồn"; hover zoom nhẹ + viền vàng | P0 | S | B-004 | Khớp bố cục mockup |
| B-104 | Story of the Month | P0 | S | B-004 | Lấy từ story có `storyOfMonth: true` |
| B-105 | Sản phẩm nổi bật, 2 tab Sẵn hàng / Đặt trước | P0 | S | B-101 | Tab dùng được bằng bàn phím (ARIA tabs) |
| B-106 | Mini piano 1 quãng tám: chuột / chạm / phím máy tính; Web Audio tự tổng hợp âm; mở âm trên iOS sau lần chạm đầu; link tới sản phẩm piano | P1 | M | B-002 | Có tiếng trên Chrome desktop, Safari iOS, Chrome Android |
| B-107 | Khách hàng kể lại: 3 review có ảnh/video | P1 | S | B-004 | Review có media xếp trước |
| B-108 | Triết lý một dòng + link "Về chúng tôi" | P1 | S | B-005 | — |

---

## Phần 2 — Cửa hàng & Sản phẩm

| ID | Hạng mục | Ưu tiên | Cỡ | Phụ thuộc | Xong khi |
|---|---|---|---|---|---|
| B-201 | `/cua-hang` và `/cua-hang/[danh-muc]`: banner danh mục, lưới `ProductCard` | P0 | M | B-101 | Có trang "tất cả" + 3 danh mục; danh mục sai → 404 |
| B-202 | Bộ lọc (dòng, trạng thái, khoảng giá, có tuỳ biến) + sắp xếp; đồng bộ query string | P0 | M | B-201 | Mở link có query → đúng bộ lọc; có nút xoá lọc và trạng thái "không có kết quả" |
| B-203 | Product page khung 2 cột: cột phải sticky, breadcrumb, tên, hook, giá, badge, thông tin pre-order, thông số dạng accordion, nút THÊM VÀO GIỎ / MUA NGAY (nối giỏ ở B-301) | P0 | M | B-004 | Đúng Spec §5.4; mọi sản phẩm được render sẵn (static) |
| B-204 | Gallery + lightbox toàn màn hình: ảnh & video, vuốt, phím mũi tên, zoom, Esc, giữ focus | P0 | L | B-203 | Đạt tiêu chí lightbox ở Spec §10 |
| B-205 | `lib/pricing`: tính giá theo tuỳ biến, tiền cọc, phí ship — **dùng chung client & server**; unit test | P0 | M | B-003 | Test phủ: lựa chọn cộng giá, ô chữ có phí, cọc 50%, làm tròn VND, giỏ nhiều dòng |
| B-206 | Form tuỳ biến render động từ `options` (select / text / textarea, bộ đếm ký tự, bắt buộc); giá tổng cập nhật ngay | P0 | M | B-205 | Thiếu lựa chọn bắt buộc → không cho thêm giỏ, báo lỗi rõ tại ô |
| B-207 | Storyteller's Note: typography tạp chí (cột ~65 ký tự, drop-cap, trích dẫn nổi bật) | P0 | S | B-203 | Hiển thị mở, không giấu trong tab |
| B-208 | Product Journey: slideshow các bước (số + ảnh + chú thích) hoặc video time-lapse | P1 | M | B-203 | Ẩn hẳn nếu sản phẩm không có `journey` |
| B-209 | Bối cảnh lịch sử: thời kỳ, địa điểm, nguồn tư liệu | P1 | S | B-203 | Chỉ hiện khi có `historical` |
| B-210 | Review trên product page: có media xếp trước, rồi theo số sao; media mở bằng lightbox | P0 | S | B-204 | — |
| B-211 | Câu chuyện liên quan + sản phẩm cùng dòng | P1 | S | B-101 | — |

---

## Phần 3 — Giỏ hàng & Đặt hàng

| ID | Hạng mục | Ưu tiên | Cỡ | Phụ thuộc | Xong khi |
|---|---|---|---|---|---|
| B-301 | Cart store (`localStorage`): mỗi dòng = sản phẩm + bộ tuỳ biến; mini-cart trượt từ phải; badge header; nối nút ở product page | P0 | M | B-206 | Tải lại trang giỏ còn nguyên; cùng sản phẩm khác lựa chọn = 2 dòng |
| B-302 | Trang `/gio-hang`: sửa số lượng, xoá, tạm tính, phí ship, tiền cọc | P0 | S | B-301 | Số liệu khớp `lib/pricing` |
| B-303 | Checkout `/thanh-toan`: họ tên, SĐT (định dạng VN), email, Tỉnh/Thành (danh sách hiện hành), Phường/Xã, địa chỉ, ghi chú; chọn COD / chuyển khoản; **chặn COD khi giỏ có hàng đặt trước** | P0 | L | B-302 | Lỗi hiện ngay tại từng ô; chạy được bằng bàn phím |
| B-304 | API `POST /api/orders`: validate, **tính lại giá phía server**, sinh mã `TEL-YYMMDD-XXXX`, chuyển tới `ORDER_WEBHOOK_URL`, rate-limit | P0 | L | B-205 | Sửa giá phía client → server vẫn dùng giá đúng; webhook lỗi → trả lỗi rõ |
| B-305 | Google Apps Script mẫu: nhận webhook → ghi Google Sheet → gửi email báo đơn cho shop; kèm hướng dẫn từng bước để bạn tự triển khai trên tài khoản Google làm việc | P0 | M | B-304 | Đơn thử xuất hiện trong Sheet + email tới hộp thư shop |
| B-306 | Trang `/thanh-toan/thanh-cong`: mã đơn, tóm tắt, hướng dẫn chuyển khoản + mã VietQR (số tiền + nội dung = mã đơn), nút Zalo | P0 | M | B-304, C-04 | App ngân hàng quét được, đúng số tiền và nội dung |
| B-307 | Xử lý lỗi & gửi lại: mất mạng / webhook lỗi → thông báo thân thiện, giữ giỏ, chống gửi trùng | P0 | S | B-304 | Bấm gửi 2 lần chỉ tạo 1 đơn |

---

## Phần 4 — Nội dung & trang phụ

| ID | Hạng mục | Ưu tiên | Cỡ | Phụ thuộc | Xong khi |
|---|---|---|---|---|---|
| B-401 | `/cau-chuyen`: dạng tạp chí, bài nổi bật lớn + lưới, lọc theo chủ đề | P0 | M | B-004 | Đúng Spec §5.5 |
| B-402 | `/cau-chuyen/[slug]`: thời gian đọc; MDX components (ảnh full-width, gallery, video, trích dẫn, `ProductCard` nhúng); nút chia sẻ (P2) | P0 | M | B-101 | Bài mẫu dùng đủ các component |
| B-403 | `/ve-chung-toi`: 6 section cuộn, hiện dần khi vào khung nhìn; parallax nhẹ (P2) | P0 | M | B-005 | Đúng Spec §5.6; tắt hiệu ứng khi reduced-motion |
| B-404 | `/lien-he`: form + API + honeypot + rate-limit → webhook (dùng chung Apps Script ở B-305) | P0 | M | B-305 | Tin nhắn thử về Sheet/email |
| B-405 | `/chinh-sach/[slug]`: khung 4 trang, nội dung tạm | P0 | S | B-005 | Có link ở footer |
| B-406 | Tìm kiếm: index tạo lúc build; gõ không dấu vẫn ra; ô tìm ở header + trang `/tim-kiem` | P1 | M | B-101 | "xe tang" → ra "xe tăng" |
| B-407 | Form đăng ký "Story of the Month" ở footer → webhook | P1 | S | B-305 | Email thử về Sheet |

---

## Phần 5 — Hoàn thiện & ra mắt

| ID | Hạng mục | Ưu tiên | Cỡ | Phụ thuộc | Xong khi |
|---|---|---|---|---|---|
| B-501 | SEO: metadata, Open Graph, JSON-LD `Product` / `Article` / `BreadcrumbList`, sitemap, robots, canonical | P0 | M | Phần 2, 4 | JSON-LD hợp lệ khi kiểm tra bằng công cụ Rich Results |
| B-502 | Analytics: GA4 + Meta Pixel; 7 sự kiện ở Spec §8 | P0 | M | B-508, C-11 | Sự kiện hiện trong chế độ debug của GA4 |
| B-503 | Rà soát accessibility: bàn phím, focus, tương phản, quét axe | P0 | M | Phần 1–4 | Không còn lỗi mức nghiêm trọng |
| B-504 | Rà soát hiệu năng: tối ưu ảnh/video, font, JS | P0 | M | Phần 1–4 | Đạt ngưỡng Lighthouse ở Spec §8 |
| B-505 | E2E (Playwright): trang chủ → sản phẩm → tuỳ biến → giỏ → đặt hàng → trang thành công (webhook giả lập) | P0 | M | Phần 3 | Chạy xanh trên Chromium + WebKit |
| B-506 | Triển khai bản preview lên Vercel + biến môi trường. Mình chuẩn bị cấu hình; bạn đăng nhập và duyệt | P0 | S | C-12 | Có link preview chạy đủ luồng đặt hàng |
| B-507 | Thay nội dung MẪU bằng nội dung thật; gỡ nhãn "MẪU" | P0 | M | C-02, C-05, C-08 | Không còn `sample: true` |
| B-508 | Banner đồng ý cookie: chỉ tải GA4/Pixel sau khi khách đồng ý (theo quy định bảo vệ dữ liệu cá nhân hiện hành) | P1 | S | B-005 | Từ chối → không có request tới GA4/Pixel |

---

## Việc cần từ bạn

| ID | Nội dung | Cần trước |
|---|---|---|
| C-01 | Bảng danh mục "mức cảm xúc × giá trị kinh tế" (bị cắt ở tin nhắn đầu) | Phần 2 — để chốt khoảng giá trong bộ lọc |
| C-02 | Danh sách sản phẩm thật: tên, giá, trạng thái, tuỳ biến, thông số | B-507 |
| C-03 | Phí ship (đồng giá, hoặc miễn phí từ X đ) | Phần 3 |
| C-04 | Thông tin nhận chuyển khoản (ngân hàng, số tài khoản, tên chủ tài khoản) — **bạn tự điền vào `.env.local`**, mình không nhập số tài khoản | B-306 |
| C-05 | Ảnh/video thật, đặc biệt video hero piano | B-507 (thay dần được từ Phần 1) |
| C-06 | Link Zalo, Messenger, Facebook, TikTok, Instagram; email; hotline | Phần 4 (trước đó dùng link tạm) |
| C-07 | Nội dung chính sách: vận chuyển, đổi trả, đặt trước, bảo mật | B-507 |
| C-08 | Câu chuyện thật: Story of the Month, Storyteller's Note từng sản phẩm | B-507 |
| C-09 | Thông tin nghệ nhân (nếu có) | B-403 |
| C-10 | Tạo Google Sheet + triển khai Apps Script trên tài khoản Google làm việc, theo hướng dẫn ở B-305 | Demo Phần 3 |
| C-11 | GA4 Measurement ID, Meta Pixel ID | B-502 |
| C-12 | Tài khoản Vercel (bạn tự đăng nhập/tạo) | B-506 |

---

## Để sau MVP (Phase 2 — chưa xếp lịch)

| ID | Hạng mục | Ghi chú |
|---|---|---|
| P2-01 | Chatbot "Người Kể Chuyện" | Spec §9.1; cần thiết kế riêng: nguồn tri thức, giọng, trần chi phí |
| P2-02 | Review thật: form gửi kèm ảnh/video + duyệt | — |
| P2-03 | Cổng thanh toán VNPay / MoMo | Cần đăng ký merchant |
| P2-04 | CMS cho chủ shop tự đăng sản phẩm/câu chuyện | — |
| P2-05 | Song ngữ Việt – Anh | — |
| P2-06 | Tài khoản khách & theo dõi đơn | — |
| P2-07 | Chuỗi email "Story of the Month" | — |

---

## Ghi chú vận hành

- **Môi trường đã kiểm tra (17/12/2026, DESKTOP-R6CC9MQ):** Node.js v24.15.0, npm 11.12.1, git 2.54.0 — đủ để build, không cần cài thêm.
- Máy này không phải lap1: khi cần mở trình duyệt để xem demo (kể cả localhost) hoặc deploy, mình hỏi bạn trước.
- Commit git cuối mỗi Phần, sau khi bạn duyệt.
