# Trang quản trị `/admin` — hướng dẫn cho chủ shop

Trang quản trị giúp bạn tự sửa **mọi nội dung trên web** (chữ, giá, ảnh, logo, sản phẩm, câu chuyện, đánh giá, bản tiếng Anh) mà không cần nhờ kỹ thuật.

Địa chỉ: **https://the-epoch-lens.vercel.app/admin**

## Cách hoạt động (đọc 1 lần)

1. Bạn sửa trong form → bấm **Lưu** (hoặc Ctrl + S).
2. Hệ thống kiểm tra nội dung. Nếu có ô sai (để trống, giá âm, link ảnh không tồn tại…) thì **không lưu**, ô lỗi được tô đỏ kèm lý do.
3. Nội dung hợp lệ được lưu thành một "commit" trên GitHub (kho mã của web) → Vercel tự dựng lại web.
4. **Đợi 1–2 phút** rồi tải lại trang web để thấy thay đổi. Trong admin thì thấy ngay.

Mọi lần lưu đều có lịch sử trên GitHub → sửa nhầm hay xoá nhầm vẫn khôi phục được (nhờ kỹ thuật).

## Cài đặt lần đầu (chủ shop tự làm, khoảng 10 phút)

Admin cần 2 thứ bí mật. **Chỉ bạn nhập**, không gửi cho ai (kể cả agent/kỹ thuật).

### Bước 1 — Tạo "chìa khoá" GitHub (token)

1. Đăng nhập GitHub bằng tài khoản sở hữu repo `ledinhchanhtue-lang/the-epoch-lens`.
2. Vào **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
3. Điền:
   - **Token name:** `the-epoch-lens-admin`
   - **Expiration:** 1 năm (đặt nhắc lịch gia hạn)
   - **Repository access:** *Only select repositories* → chọn `the-epoch-lens`
   - **Permissions → Repository permissions → Contents:** *Read and write* (các quyền khác để mặc định)
4. Bấm **Generate token** → sao chép chuỗi `github_pat_…` (chỉ hiện một lần).

### Bước 2 — Khai báo trên Vercel

1. Vào https://vercel.com → project **the-epoch-lens** → **Settings → Environment Variables**.
2. Thêm lần lượt (Environment: *Production*):

| Tên | Giá trị |
|---|---|
| `ADMIN_PASSWORD` | Mật khẩu đăng nhập admin bạn tự đặt (dài ≥ 12 ký tự) |
| `ADMIN_SESSION_SECRET` | Một chuỗi ngẫu nhiên dài bất kỳ (gõ loạn ~40 ký tự). Đổi chuỗi này = đăng xuất mọi máy |
| `GITHUB_TOKEN` | Chuỗi `github_pat_…` ở bước 1 |

3. Vào tab **Deployments** → bản mới nhất → nút **⋯ → Redeploy** để áp dụng.
4. Mở `/admin` → đăng nhập bằng `ADMIN_PASSWORD`. Thanh trên cùng màu xanh ghi "Bấm Lưu → thay đổi được ghi lên GitHub…" là xong.

> Chưa có `GITHUB_TOKEN`: admin vẫn mở được nhưng ở **chế độ chỉ xem** (thanh đỏ), không lưu được.
> Chưa có `ADMIN_PASSWORD`: trang đăng nhập báo chưa cài đặt.

## Các mục trong admin

| Mục | Sửa được gì |
|---|---|
| **Cài đặt shop** | Tên shop, concept, **logo** (và logo riêng cho giao diện Ngày), ẩn/hiện chữ cạnh logo, **favicon** (biểu tượng trên tab trình duyệt), **ảnh khi chia sẻ link** lên Facebook/Zalo, video nền trang chủ, hotline, email, Zalo, Messenger, mạng xã hội, phí ship, mức miễn phí ship |
| **Câu chữ các trang** | Mọi đoạn chữ: trang chủ, dòng chữ chạy, chân trang, Về chúng tôi, 4 trang chính sách… Có nút **EN** để sửa bản tiếng Anh |
| **Nhãn nút & thông báo** | Chữ trên nút, menu, thông báo lỗi của biểu mẫu (giữ nguyên các `{biến}` trong ngoặc nhọn) |
| **Dòng sản phẩm** | Tên, mô tả, ảnh bìa của 3 dòng sản phẩm |
| **Đánh giá của khách** | Thêm / sửa / ẩn đánh giá, ảnh khách gửi |
| **Sản phẩm** | Tên, giá, giá gốc, tình trạng (sẵn hàng / đặt trước / hết), ảnh, thông số, tuỳ chọn khách chọn (kèm giá cộng thêm), hành trình chế tác, bối cảnh lịch sử, câu chuyện liên quan, "Lời tự sự" |
| **Câu chuyện** | Tiêu đề, ảnh bìa, tóm tắt, sản phẩm liên quan, nội dung |

### Ảnh, logo, favicon

- Bấm **Tải ảnh mới** → chọn file trên máy (JPG, PNG, WebP, AVIF, GIF, MP4, WebM; **tối đa 4 MB**). Ảnh lớn nên nén trước (ví dụ tinypng.com).
- Bấm **Chọn ảnh có sẵn** để dùng lại ảnh đã tải.
- Ảnh vừa tải hiện chữ "chưa có trên web" cho tới khi Vercel dựng xong (1–2 phút) — bình thường.
- **Logo:** nên dùng PNG/WebP nền trong suốt, cao ≥ 120px. Nếu ảnh logo đã có chữ tên shop thì tắt ô "Hiện tên thương hiệu cạnh logo". Logo sáng màu không hợp nền giao diện Ngày → tải thêm "Logo cho giao diện Ngày".
- **Favicon:** ảnh vuông PNG 512×512.
- **Ảnh chia sẻ link:** 1200×630. Facebook lưu ảnh cũ một thời gian; dùng https://developers.facebook.com/tools/debug/ → "Scrape Again" để cập nhật.
- Không nhận file SVG tải lên (vì lý do bảo mật).

### Thêm / xoá sản phẩm, câu chuyện

- **+ Thêm sản phẩm**: đặt tên, đường dẫn (tự tạo, không dấu), chọn một sản phẩm có sẵn để sao chép → sửa lại từng ô. Đường dẫn không đổi được sau khi tạo.
- Sản phẩm mới chỉ có bản tiếng Việt. Mở tab **English** → form điền sẵn chữ tiếng Việt để dịch → Lưu.
- **Xoá**: nút Xoá ở góc phải trang sửa. Nếu sản phẩm còn được review hoặc câu chuyện nhắc tới, hệ thống sẽ báo nơi cần bỏ liên kết trước.
- Bỏ tick **"Dữ liệu mẫu"** khi đã thay bằng sản phẩm thật — nhãn "Mẫu" sẽ biến mất.

### Lưu ý

- Hai người sửa cùng một mục cùng lúc: người lưu sau sẽ được báo "đã có người khác sửa" → tải lại trang rồi sửa lại.
- Rời trang khi chưa lưu → trình duyệt hỏi lại.
- Đăng nhập sai 5 lần → khoá 15 phút.
- Phiên đăng nhập giữ 7 ngày; bấm **Đăng xuất** khi dùng máy chung.

## Ghi chú kỹ thuật

- Code: `app/admin/`, `components/admin/`, `lib/admin/`. Form sinh tự động từ schema zod (`lib/content/schema.ts`) → thêm trường mới vào schema là admin tự có ô nhập; nhãn tiếng Việt ở `components/admin/labels.ts`.
- Lưu = Git Data API (blob → tree → commit → cập nhật ref, `force: false`), chỉ ghi được các file trong danh sách cho phép (`lib/admin/repo.ts`): `content/**` và `public/media/uploads/*`.
- Trước khi ghi, toàn bộ nội dung (kể cả thay đổi) được chạy lại qua bộ kiểm tra như lúc build → không thể lưu nội dung làm hỏng build.
- Chạy thử trên máy không cần token: đặt `ADMIN_PASSWORD` trong `.env.local`, `npm run dev` → admin ghi thẳng vào thư mục dự án (thanh vàng "Chế độ thử trên máy").
- Biến môi trường tuỳ chọn: `GITHUB_REPO` (mặc định `ledinhchanhtue-lang/the-epoch-lens`), `GITHUB_BRANCH` (mặc định `main`).
