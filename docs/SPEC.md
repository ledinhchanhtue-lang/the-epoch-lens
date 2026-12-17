# SPEC — Website "The Epoch Lens · Tí Hon Kể Chuyện"

> **Trạng thái:** v1.0 — **đã duyệt** 17/12/2026, chấp nhận toàn bộ giá trị mặc định ở mục 11. Analytics chốt GA4 + Meta Pixel.
> **Đầu vào:** phân tích ToysUncle.art, kế hoạch thiết kế và định vị thương hiệu (do chủ dự án cung cấp), mockup trang chủ [`docs/reference/mockup-home.webp`](reference/mockup-home.webp).
> **Người đọc:** coding agent sẽ build. Chỗ nào ghi **[CHỐT]** là quyết định chủ dự án cần xác nhận; hiện đang để giá trị mặc định đề xuất (xem mục 11).

---

## 0. Tóm tắt

Website bán mô hình tí hon (Fidget, Quân sự, Diorama) theo hướng **kể chuyện**: không bán nhựa hay gỗ, mà bán *"câu chuyện trong lòng bàn tay"*.

| Học từ ToysUncle.art | Làm tốt hơn ToysUncle.art |
|---|---|
| Ảnh/video lớn, chất lượng cao | **Lớp kể chuyện** ở mọi trang: hook trên card, Storyteller's Note, Product Journey, bối cảnh lịch sử |
| Xem media toàn màn hình khi click | **Không khí** "bảo tàng ban đêm": tối, vàng ấm, sương mờ, chuyển động chậm — mềm và bí ẩn thay vì cứng |
| Lưới sản phẩm gọn | **Tương tác/fidget ngay trên web**: mini piano bấm được, ticker trích dẫn, tuỳ biến rõ ràng |
| Phân loại Ready to Ship / Pre-order | Review **ưu tiên ảnh/video** của khách |

---

## 1. Mục tiêu & cách đo

| Mục tiêu | Chỉ số (GA4 / Plausible) |
|---|---|
| Khách hiểu "bán câu chuyện" ngay khi vào | Tỷ lệ cuộn qua hero; thời gian trên trang chủ |
| Khách đọc câu chuyện trước khi mua | % phiên product page cuộn tới Storyteller's Note |
| Chốt đơn | Tỷ lệ gửi đơn / phiên product page |
| Giữ chân nhóm sưu tầm & yêu lịch sử | Số đăng ký nhận "Story of the Month" |

---

## 2. Phạm vi

### Phase 1 — MVP (build trước)
- Trang chủ, Cửa hàng (danh mục + lọc), Product page, Câu chuyện (blog), Về chúng tôi, Liên hệ, Chính sách.
- Giỏ hàng + Đặt hàng (**chưa có cổng thanh toán online**: COD + chuyển khoản).
- Tìm kiếm cơ bản.
- Nội dung quản lý bằng file (MDX/JSON) trong repo — chưa cần CMS hay database.
- Media placeholder cho tới khi có ảnh/video thật; dữ liệu mẫu ghi rõ nhãn **MẪU**.

### Phase 2 — sau khi MVP chạy
- Chatbot **"Người Kể Chuyện"** (mục 9.1).
- Review thật có upload ảnh/video + duyệt.
- Cổng thanh toán online (VNPay / MoMo…), tài khoản khách, theo dõi đơn.
- CMS để chủ shop tự đăng sản phẩm; song ngữ Việt – Anh.

### Ngoài phạm vi
App mobile, marketplace nhiều người bán, quản lý kho phức tạp.

---

## 3. Khách hàng & hành trình chính

| Nhóm | Dòng sản phẩm | Cần gì trên web | Hành trình chính |
|---|---|---|---|
| **Gen Z & dân văn phòng** | Miniature Fidget | Quà độc bản, cảm xúc, giải toả stress, tuỳ biến (khắc tên, chọn bài hát) | Hero → thẻ Fidget → Product → chọn tuỳ biến → đặt |
| **Người sưu tầm trung niên** | Military Models | Ảnh cận chi tiết, thông số, độ hiếm, đặt trước | Cửa hàng (lọc) → Product (gallery, thông số, Product Journey) → Pre-order |
| **Người yêu lịch sử & chính trị** | Diorama Art | Bối cảnh sự kiện, chiều sâu tư duy, nguồn tư liệu | Story of the Month / Câu chuyện → diorama liên quan → đặt làm riêng |

---

## 4. Sitemap & routes

```
/                              Trang chủ
/cua-hang                      Tất cả sản phẩm (lọc: dòng, trạng thái, giá, có tuỳ biến)
/cua-hang/[danh-muc]           miniature-fidget | military-models | diorama-art
/san-pham/[slug]               Product page
/cau-chuyen                    Danh sách câu chuyện (blog)
/cau-chuyen/[slug]             Bài câu chuyện
/ve-chung-toi                  About / Our Story
/lien-he                       Liên hệ
/gio-hang                      Giỏ hàng
/thanh-toan                    Checkout (form đặt hàng)
/thanh-toan/thanh-cong         Xác nhận đơn
/tim-kiem?q=                   Kết quả tìm kiếm
/chinh-sach/[slug]             van-chuyen | doi-tra | dat-truoc | bao-mat
```

- Slug tiếng Việt không dấu; slug danh mục giữ tiếng Anh như tên dòng sản phẩm.
- Menu chính **[CHỐT]**: `TRANG CHỦ · CỬA HÀNG · CÂU CHUYỆN · VỀ CHÚNG TÔI · LIÊN HỆ` + icon tìm kiếm, giỏ hàng. (Mockup dùng tiếng Anh: HOME · SHOP · BLOG · CONTACT.)

---

## 5. Chi tiết từng trang

### 5.1 Khung chung (mọi trang)

**Header** — sticky; nền trong suốt trên hero, chuyển nền tối mờ (blur) khi cuộn.
- Trái: logo (ngôi sao trong khung vuông viền vàng) + chữ "The Epoch Lens" + dòng tagline nhỏ.
- Giữa: menu; mục đang xem có gạch chân vàng mảnh.
- Phải: tìm kiếm, giỏ hàng (badge số lượng).
- Mobile: hamburger → menu toàn màn hình.

**Ticker tape** — ngay dưới header.
- Dòng chữ chạy ngang chậm, các trích dẫn ngắn từ câu chuyện của sản phẩm nổi bật; mỗi câu bấm được → product page tương ứng.
- Dừng khi hover/focus. Khi `prefers-reduced-motion`: đứng yên, đổi câu bằng fade mỗi ~6 giây.
- Nguồn: field `tickerQuote` của sản phẩm `featured: true`; fallback `site.json`.

**Footer** — tagline, link chính sách, mạng xã hội (Facebook, TikTok, Instagram, Zalo), form đăng ký "Story of the Month" (email), thông tin liên hệ.

**Nút liên hệ nổi** (góc phải dưới) — MVP: mở Zalo/Messenger. Phase 2: mở chatbot.

### 5.2 Trang chủ (bám mockup + bổ sung)

1. **Hero** full-width
   - Video loop tắt tiếng: ngón tay chạm phím piano → các phím tự nhảy. Overlay gradient tối để chữ đọc rõ.
   - Headline: **MỌI KHOẢNH KHẮC VĨ ĐẠI ĐỀU NẰM GỌN TRONG LÒNG BÀN TAY BẠN**
   - Nút viền vàng **KHÁM PHÁ BỘ SƯU TẬP** → `/cua-hang`.
   - Có `poster` khi video chưa tải; mobile dùng bản video nhẹ hơn hoặc ảnh tĩnh.
2. **3 thẻ danh mục** — lưới 3 cột (desktop) / 1 cột (mobile); ảnh nền + tiêu đề in hoa + subtitle vàng nghiêng:
   | Tiêu đề | Subtitle "linh hồn" |
   |---|---|
   | MINIATURE FIDGET | Nơi cảm xúc thăng hoa trong từng chạm. |
   | MILITARY MODELS | Dựng lại lịch sử, sống trọn đam mê. |
   | DIORAMA ART | Khoảnh khắc vĩ đại, vĩnh cửu trong không gian. |

   Hover: ảnh zoom nhẹ (1.04–1.06), hiện viền vàng mảnh.
3. **Story of the Month** — ảnh lớn bên trái; bên phải: nhãn `STORY OF THE MONTH`, tiêu đề, đoạn dẫn 2–3 dòng, nút **KHÁM PHÁ CÂU CHUYỆN**. Nguồn: story có `storyOfMonth: true`.
4. *(bổ sung)* **Sản phẩm nổi bật** — 4–8 product card, 2 tab: **Sẵn hàng** / **Đặt trước**.
5. *(bổ sung)* **Góc fidget tương tác** — mini bàn phím piano 1 quãng tám (SVG/CSS), bấm chuột/chạm/phím máy tính đều phát nốt (Web Audio API tự tổng hợp âm, không cần file âm thanh). Dòng chữ: *"Thử chạm như cách Người Tàng Hình chơi đàn"* → link sản phẩm piano. Đây là điểm khác biệt mà ToysUncle không có.
6. *(bổ sung)* **Khách hàng kể lại** — 3 review có ảnh/video.
7. *(bổ sung)* **Triết lý một dòng** + link "Về chúng tôi".

### 5.3 Cửa hàng / Danh mục

- Banner danh mục: tên + subtitle linh hồn + 1 đoạn giới thiệu ngắn.
- **Bộ lọc:** dòng sản phẩm, trạng thái (Sẵn hàng / Đặt trước / Hết hàng), khoảng giá, "có tuỳ biến". **Sắp xếp:** nổi bật, mới nhất, giá.
- Lọc chạy phía client, đồng bộ lên query string (chia sẻ link lọc được).
- **Product card:**
  - Ảnh; hover → ảnh thứ hai hoặc clip ngắn tự chạy (tắt tiếng).
  - Badge trạng thái: `READY TO SHIP` hoặc `PRE-ORDER · giao dự kiến T{tháng}`.
  - Tên, **1 dòng hook câu chuyện** (field `hook`), giá.

### 5.4 Product page — trọng tâm của website

Desktop 2 cột: trái ~60% media, phải ~40% thông tin (cột phải sticky). Mobile xếp dọc.

**Cột trái — Media**
- Media chính lớn + dải thumbnail. Video giới thiệu (nếu có) là media đầu tiên.
- Click → **lightbox toàn màn hình**: vuốt / phím mũi tên, zoom ảnh, video có điều khiển, đóng bằng Esc hoặc nút ×, giữ focus trong lightbox.

**Cột phải — Thông tin & mua**
- Breadcrumb, tên, hook, giá (giá gốc gạch ngang nếu đang giảm), badge trạng thái.
- **Pre-order:** tháng giao dự kiến, % đặt cọc, số suất còn lại (nếu giới hạn).
- **Tuỳ biến** (render động từ `options`):
  - `select` — màu, loại đế…
  - `text` — khắc tên (giới hạn ký tự, hiện bộ đếm).
  - `textarea` — **yêu cầu bài hát** cho piano + ghi chú.
  - Mỗi lựa chọn có thể cộng giá; **giá tổng cập nhật ngay**.
- Số lượng · nút chính **THÊM VÀO GIỎ** · nút phụ **MUA NGAY** · link "Hỏi qua Zalo".
- Thông số (accordion): kích thước, tỷ lệ (1:35, 1:72…), chất liệu, thời gian chế tác, cách bảo quản.

**Dưới 2 cột — Lớp kể chuyện** (hiển thị mở, không giấu trong tab)
1. **The Storyteller's Note — Lời tự sự của Người Kể Chuyện**: đoạn văn dài (MDX), typography kiểu tạp chí — cột hẹp ~65 ký tự, drop-cap, trích dẫn nổi bật.
2. **Product Journey — Hành trình chế tác**: slideshow các bước (số bước + ảnh + chú thích) hoặc video time-lapse.
3. **Bối cảnh lịch sử** (Military/Diorama): thời kỳ, địa điểm, nguồn tư liệu tham khảo.
4. **Khách hàng kể lại**: review **có ảnh/video xếp trước**, sau đó theo số sao; media review mở bằng lightbox.
5. **Câu chuyện liên quan** + **Sản phẩm cùng dòng**.

### 5.5 Câu chuyện (Blog)
- Danh sách dạng tạp chí: bài nổi bật lớn trên cùng, lưới bên dưới; lọc theo chủ đề (Lịch sử · Hậu trường chế tác · Cảm hứng).
- Bài viết: ảnh hero, thời gian đọc, nội dung MDX (ảnh full-width, gallery, video nhúng, trích dẫn), khối **"Sản phẩm trong câu chuyện này"** (product card nhúng), nút chia sẻ.

### 5.6 Về chúng tôi / Our Story
Trang cuộn dài, mỗi section một "màn":
1. Mở đầu: *"Chúng tôi không bán nhựa hay gỗ. Chúng tôi bán câu chuyện trong lòng bàn tay."*
2. Tại sao lại là đồ tí hon?
3. Tầm nhìn: biến vật thể vô tri thành nguồn cảm hứng.
4. Nghệ nhân (ảnh, tên, một câu) **[CHỐT]**.
5. Quy trình chế tác tóm tắt.
6. CTA về Cửa hàng.

Hiệu ứng fade/slide nhẹ khi section vào khung nhìn, parallax nhẹ ảnh nền — tắt khi `prefers-reduced-motion`.

### 5.7 Liên hệ
Form: tên, SĐT/email, loại yêu cầu (đặt làm riêng / hỏi sản phẩm / hợp tác), nội dung. Kèm kênh Zalo, Messenger, email, giờ phản hồi. Chống spam: honeypot + giới hạn tần suất.

### 5.8 Giỏ hàng & Đặt hàng (MVP, không cổng thanh toán)
- Giỏ lưu `localStorage`; khi thêm sản phẩm, mini-cart trượt ra từ bên phải.
- Mỗi dòng giỏ giữ nguyên lựa chọn tuỳ biến (cùng sản phẩm, khác lựa chọn = 2 dòng).
- Checkout 1 trang: họ tên, SĐT (validate định dạng VN), email (tuỳ chọn), địa chỉ theo đơn vị hành chính 2 cấp hiện hành (Tỉnh/Thành → Phường/Xã) + địa chỉ cụ thể, ghi chú.
- Phương thức thanh toán:
  - **COD** — chỉ cho đơn toàn sản phẩm sẵn hàng.
  - **Chuyển khoản** — bắt buộc với pre-order (đặt cọc theo `depositPercent`).
- Gửi đơn → `POST /api/orders`:
  1. Validate payload (schema).
  2. **Tính lại giá phía server** từ dữ liệu sản phẩm — không tin giá client gửi lên.
  3. Sinh mã đơn `TEL-YYMMDD-XXXX`.
  4. Chuyển tiếp đơn tới `ORDER_WEBHOOK_URL` **[CHỐT kênh nhận đơn]** + gửi email thông báo cho shop.
- Trang thành công: mã đơn, tóm tắt đơn, hướng dẫn chuyển khoản kèm **mã QR VietQR** (số tiền + nội dung = mã đơn) nếu chọn chuyển khoản, nút Zalo để xác nhận nhanh.
- Lỗi mạng/webhook: báo lỗi thân thiện, **không xoá giỏ**, cho gửi lại.

### 5.9 Tìm kiếm
Client-side trên tên, hook, tag, danh mục (index tạo lúc build). Gõ không dấu vẫn ra kết quả có dấu ("xe tang" → "xe tăng").

### 5.10 Chính sách
Vận chuyển, đổi trả, đặt trước (cọc, hoàn cọc, trễ hạn), bảo mật. Agent dựng khung; chủ shop cung cấp nội dung.

---

## 6. Mô hình dữ liệu (MVP — file-based)

```
content/
  products/<slug>.mdx      # frontmatter = dữ liệu; body = Storyteller's Note
  stories/<slug>.mdx
  categories.json
  reviews.json
  site.json                # tagline, ticker fallback, mạng xã hội, thông tin chuyển khoản hiển thị
public/media/products/<slug>/...
public/media/stories/<slug>/...
```

Validate bằng schema lúc build — **content sai schema thì build fail** (không để lỗi lọt lên web).

```ts
type Product = {
  slug: string;
  name: string;
  category: 'miniature-fidget' | 'military-models' | 'diorama-art';
  hook: string;                 // 1 dòng "linh hồn", hiện trên card
  tickerQuote?: string;         // trích dẫn cho ticker
  price: number;                // VND
  compareAtPrice?: number;
  status: 'ready' | 'preorder' | 'soldout';
  preorder?: { etaMonth: string; depositPercent: number; slotsLeft?: number };
  featured?: boolean;
  media: { type: 'image' | 'video'; src: string; poster?: string; alt: string }[]; // alt bắt buộc
  journey?: { step: number; title: string; caption: string; media: string }[];
  historical?: { period: string; place: string; sources: { title: string; url?: string }[] };
  specs: { size?: string; scale?: string; material?: string; leadTime?: string; care?: string };
  options?: ProductOption[];
  tags: string[];
  relatedStories?: string[];
  sample?: boolean;             // true = dữ liệu MẪU, hiện nhãn "MẪU" trên giao diện
};

type ProductOption =
  | { id: string; label: string; type: 'select'; required: boolean;
      choices: { label: string; priceDelta: number }[] }
  | { id: string; label: string; type: 'text' | 'textarea'; required: boolean;
      maxLength: number; priceDelta?: number; help?: string };

type Story = {
  slug: string; title: string; excerpt: string; cover: string;
  topic: 'lich-su' | 'hau-truong' | 'cam-hung';
  publishedAt: string; storyOfMonth?: boolean; products?: string[];
};

type Review = {
  productSlug: string; name: string; rating: 1 | 2 | 3 | 4 | 5;
  text: string; media?: { type: 'image' | 'video'; src: string }[];
  date: string; verified: boolean;
};

type OrderPayload = {           // gửi tới ORDER_WEBHOOK_URL
  orderCode: string; createdAt: string;
  customer: { name: string; phone: string; email?: string;
              province: string; ward: string; address: string; note?: string };
  items: { slug: string; name: string; qty: number; unitPrice: number;
           options: Record<string, string>; lineTotal: number }[];
  subtotal: number; shippingFee: number; total: number; depositDue: number;
  paymentMethod: 'cod' | 'bank_transfer';
};
```

**Dữ liệu mẫu cho bản đầu** (gắn `sample: true`), 2–3 sản phẩm mỗi dòng, lấy ý từ mockup:
- Fidget: *Người Tàng Hình* — piano tự đàn, tuỳ biến bài hát; *Ngôi nhà bóng bay*.
- Military: xe tăng Thế chiến II tỷ lệ 1:35, weathering.
- Diorama: 1–2 diorama sự kiện lịch sử (xem lưu ý mục 12).

---

## 7. Design system (rút từ mockup)

> **Đổi hướng 17/12/2026 (chủ dự án yêu cầu):** màu chủ đạo **violet** + phong cách **"Nghìn lẻ một đêm"**. Bảng màu than chì / vàng và font Barlow Condensed bên dưới **không còn dùng**. Bản hiện hành nằm trong `app/globals.css`:
> - Nền đêm tím `#170d2b` / khối `#21143b` / nổi `#2c1b4d` / đường kẻ `#3d2a66`; chữ `#f4ecdc`, chữ phụ `#ab9fc9`; nhấn vàng đèn lồng `#e0b75e` (hover `#f3d58e`); tím thạch anh `#9b6cf2`.
> - Chữ hiển thị: Cormorant Garamond in hoa (giãn chữ 0.05em); chữ thân: Be Vietnam Pro.
> - Họa tiết: khung **vòm cửa cung điện** (`arch`, `arch-wide`), **sao 8 cánh** (logo, dấu phân cách, `pattern-stars`), trăng lưỡi liềm, nền trời sao cố định, sao lấp lánh (`animate-twinkle`, tắt khi giảm chuyển động).

**Màu**

| Token | Giá trị đề xuất | Dùng cho |
|---|---|---|
| `--bg` | `#1c1c1e` | nền chính (than chì) |
| `--surface` | `#26262a` | thẻ, khối |
| `--text` | `#ece8e1` | chữ chính (trắng ngà) |
| `--muted` | `#9a958c` | chữ phụ |
| `--gold` | `#c9a45c` | nhấn: viền nút, subtitle, gạch chân menu |
| `--gold-soft` | `#c9a45c33` | viền mờ, hover |

**Chữ** — bắt buộc có subset tiếng Việt; agent kiểm tra lại trên Google Fonts và render thử "Khoảnh khắc vĩ đại", "Người Tàng Hình", "ượ ỗ ẫ" trước khi chốt:
- Headline: sans condensed đậm, in hoa (đề xuất *Oswald* hoặc *Barlow Condensed*).
- Subtitle / trích dẫn: serif nghiêng màu vàng (đề xuất *Cormorant Garamond Italic*).
- Body: *Be Vietnam Pro*.

**Thành phần & cảm giác**
- Nút: viền 1px vàng, chữ in hoa giãn chữ (~0.12em), nền trong suốt; hover → nền vàng, chữ tối.
- Ảnh: tông tối, ánh sáng điện ảnh, sương mờ; bo góc 0–2px (sắc nét kiểu phòng triển lãm).
- Chuyển động: chậm và mềm (300–600ms, ease-out), không nảy; giảm/tắt toàn bộ khi `prefers-reduced-motion`.
- Không khí tổng thể: **"bảo tàng ban đêm"** — tối, vàng ấm, nhiều khoảng thở; dòng Fidget mang phần thơ mộng qua ảnh (bóng bay, ánh đèn piano).

---

## 8. Kỹ thuật

**Stack đề xuất [CHỐT]:** Next.js (App Router, TypeScript) + Tailwind CSS, nội dung MDX trong repo, deploy Vercel. Dùng phiên bản ổn định mới nhất; agent tra tài liệu hiện hành trước khi viết code.

| Phương án | Ưu | Nhược |
|---|---|---|
| **A. Next.js + Vercel** *(đề xuất)* | Tự do làm lớp kể chuyện & tương tác; SEO tốt; có API route cho đặt hàng và chatbot Phase 2; dễ gắn CMS sau | Phải tự làm giỏ hàng/đặt hàng; chưa có trang quản trị đơn |
| B. Haravan / Sapo (theme) | Có sẵn thanh toán, quản lý đơn, kho | Khó làm lớp kể chuyện, tương tác; phụ thuộc theme |
| C. HTML tĩnh | Rẻ, đơn giản nhất | Khó mở rộng (giỏ hàng, chatbot, CMS) |

**Yêu cầu chung**
- **Media:** ảnh AVIF/WebP, lazy-load, kích thước responsive; video MP4 (H.264) + WebM, hero ≤ ~5 MB, luôn có `poster`; video ngoài hero `preload="metadata"`.
- **Hiệu năng:** Lighthouse mobile — Performance ≥ 85; Accessibility, SEO, Best Practices ≥ 95; LCP < 2.5s trên 4G.
- **SEO:** metadata + Open Graph từng trang; JSON-LD `Product` (giá, tình trạng còn hàng/đặt trước), `Article` cho câu chuyện, `BreadcrumbList`; `sitemap.xml`, `robots.txt`, canonical.
- **Analytics [CHỐT]:** GA4 hoặc Plausible + Meta Pixel. Sự kiện: `view_item`, `add_to_cart`, `begin_checkout`, `purchase` (gửi đơn thành công), `open_story_note`, `play_video`, `piano_interact`.
- **Accessibility:** dùng được hoàn toàn bằng bàn phím, focus ring rõ, alt text bắt buộc (trong schema), lightbox giữ focus, tương phản chữ ≥ 4.5:1.
- **Bảo mật:** webhook/khoá để trong biến môi trường; validate phía server; rate-limit API đặt hàng & liên hệ; không thu, không lưu dữ liệu thẻ.
- **Cấu trúc:** `app/`, `components/`, `content/`, `lib/` (schema, cart, pricing, search), `public/media/`.
- **Test:** unit cho tính giá (tuỳ biến + cọc + phí ship) và schema content; e2e (Playwright) cho luồng *trang chủ → sản phẩm → tuỳ biến → giỏ → đặt hàng → trang thành công*.

---

## 9. Tích hợp

| Tính năng | MVP | Phase 2 |
|---|---|---|
| Nhận đơn | Webhook → Google Sheet + email cho shop | Haravan/Sapo hoặc DB + trang quản trị |
| Thanh toán | COD + chuyển khoản (VietQR) | VNPay / MoMo |
| Chat | Nút Zalo / Messenger | Chatbot "Người Kể Chuyện" |
| Review | JSON tuyển chọn (nhập tay) | Form gửi review có ảnh/video + duyệt |
| Email marketing | Form đăng ký → webhook | Chuỗi email "Story of the Month" |

> Lưu ý: n8n hiện chỉ chạy local trên lap1 → không dùng làm endpoint nhận đơn công khai, trừ khi đưa lên n8n cloud hoặc expose qua tunnel.

### 9.1 Chatbot "Người Kể Chuyện" (Phase 2 — thiết kế chi tiết ở backlog riêng)
- Trả lời câu hỏi về **lịch sử/bối cảnh** của diorama & mô hình, dựa trên kho nội dung của site (stories, `historical`, Storyteller's Note) — trích nguồn, nói rõ khi không chắc.
- Gợi ý sản phẩm liên quan; chuyển sang người thật (Zalo) khi hỏi về đơn hàng, giá đặt làm riêng.
- Giọng kể chuyện, trung lập với chủ đề chính trị.
- Dùng LLM qua API phía server (đề xuất Claude); có giới hạn tần suất và trần chi phí.

---

## 10. Tiêu chí nghiệm thu MVP

- [ ] Mọi route ở mục 4 hiển thị đúng trên Chrome, Safari, Firefox bản mới; từ mobile 375px tới desktop 1440px.
- [ ] Trang chủ khớp bố cục mockup (header, hero, 3 thẻ danh mục + subtitle, Story of the Month) và có ticker.
- [ ] Thêm sản phẩm mới chỉ cần thêm 1 file MDX + ảnh, không sửa code.
- [ ] Lightbox ảnh/video toàn màn hình dùng được bằng chuột, chạm và bàn phím.
- [ ] Tuỳ biến: giá cập nhật đúng; giỏ giữ đúng lựa chọn; giá server tính lại khớp giá client.
- [ ] Pre-order hiển thị tháng giao + tiền cọc; không cho chọn COD với pre-order.
- [ ] Gửi đơn thành công → webhook nhận đúng `OrderPayload`; lỗi mạng → báo lỗi, giỏ còn nguyên.
- [ ] Review có ảnh/video được xếp trước.
- [ ] Mini piano phát âm trên desktop & mobile (iOS: âm thanh bật sau lần chạm đầu).
- [ ] Tiếng Việt hiển thị đúng dấu ở cả 3 font.
- [ ] Đạt ngưỡng Lighthouse mục 8; console không có lỗi.
- [ ] `prefers-reduced-motion`: ticker đứng yên, tắt parallax, không tự phát video.

---

## 11. Quyết định cần chốt

| # | Câu hỏi | Mặc định đề xuất |
|---|---|---|
| 1 | Tên thương hiệu hiển thị | **The Epoch Lens** là logo; **Tí Hon Kể Chuyện** là concept/tagline tiếng Việt |
| 2 | Ngôn ngữ menu | Menu tiếng Việt; tên 3 dòng sản phẩm giữ tiếng Anh |
| 3 | Stack | Phương án A — Next.js + Vercel |
| 4 | Kênh nhận đơn | Google Sheet + email |
| 5 | Thanh toán & cọc pre-order | COD + chuyển khoản; cọc 50% cho pre-order |
| 6 | Phí ship | Cần chủ shop chốt (đồng giá, hoặc miễn phí từ X đ) |
| 7 | Tên miền | Chưa có — dùng tên miền tạm của Vercel khi thử nghiệm |
| 8 | Ảnh/video | Bản đầu dùng ảnh placeholder, thay ảnh/video thật khi có |
| 9 | Danh sách sản phẩm & giá | Cần chủ shop gửi; bản đầu dùng 6–9 sản phẩm **MẪU** |
| 10 | Mục nghệ nhân ở trang Về chúng tôi | Có, nếu có ảnh + giới thiệu |

---

## 12. Rủi ro & lưu ý

- **Media quyết định thành bại.** Lợi thế học từ ToysUncle chỉ có khi có ảnh/video thật chất lượng cao (cận cảnh, ánh sáng tốt, video tương tác). Cần lên kế hoạch chụp/quay song song với build.
- **Chủ đề chính trị nhạy cảm.** Mockup có diorama Bakhmut (cờ Ukraine) và cảnh xe tăng trước cổng thành gợi Thiên An Môn. Các chủ đề này dễ bị Facebook/TikTok từ chối quảng cáo hoặc gây tranh cãi tại Việt Nam. Đề xuất: không đặt ở trang chủ trong giai đoạn chạy quảng cáo; mỗi diorama lịch sử ghi rõ bối cảnh và nguồn tư liệu, giọng trung lập.
- **Không sao chép ToysUncle.** Chỉ học cách trình bày; không dùng ảnh, chữ hay bố cục y hệt.
- **Nhạc trong video quảng bá.** Video piano phát bài hát có bản quyền có thể bị gỡ trên mạng xã hội — ưu tiên nhạc tự do bản quyền cho video công khai.
- **Danh mục sản phẩm chưa đủ.** Phần "phân loại theo mức độ cảm xúc × giá trị kinh tế" trong tin nhắn bị cắt; ảnh đính kèm là mockup trang chủ, không phải bảng danh mục. Cần bảng này để chốt bộ lọc giá và dữ liệu mẫu.

---

## Phụ lục A — Copy mẫu

| Vị trí | Nội dung |
|---|---|
| Hero | MỌI KHOẢNH KHẮC VĨ ĐẠI ĐỀU NẰM GỌN TRONG LÒNG BÀN TAY BẠN |
| CTA hero | KHÁM PHÁ BỘ SƯU TẬP |
| CTA Story of the Month | KHÁM PHÁ CÂU CHUYỆN |
| Mở đầu Về chúng tôi | Chúng tôi không bán nhựa hay gỗ. Chúng tôi bán câu chuyện trong lòng bàn tay. |

Ticker (ví dụ — sẽ thay bằng trích dẫn từ sản phẩm thật):
- "Người Tàng Hình vẫn chơi tiếp bản nhạc bạn bỏ dở."
- "Ngôi nhà bay lên bằng tất cả những điều chưa kịp nói."
- "Mỗi vệt bùn trên bánh xích là một ngày không ai kể lại."

## Phụ lục B — Tham chiếu
- Mockup trang chủ: [`docs/reference/mockup-home.webp`](reference/mockup-home.webp)
- Website tham chiếu: toysuncle.art (chỉ tham khảo cách trình bày)
