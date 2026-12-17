/** Định dạng thủ công để server và trình duyệt ra cùng một chuỗi (tránh lệch hydration do ICU). */
export function formatVnd(n: number) {
  const sign = n < 0 ? "−" : "";
  return `${sign}${String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} ₫`;
}

/** "2027-02" → "T02/2027" */
export function formatEta(month: string) {
  const [y, m] = month.split("-");
  return `T${m}/${y}`;
}

/** "2026-12-01" → "01/12/2026" */
export function formatDate(date: string) {
  const [y, m, d] = date.split("-");
  return `${d}/${m}/${y}`;
}

/** Bỏ dấu tiếng Việt để tìm kiếm: "Xe tăng" → "xe tang" */
export function normalizeVi(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

export const TOPIC_LABEL = {
  "lich-su": "Lịch sử",
  "hau-truong": "Hậu trường chế tác",
  "cam-hung": "Cảm hứng",
} as const;

export const NAV = [
  { href: "/", label: "Trang chủ" },
  { href: "/cua-hang", label: "Cửa hàng" },
  { href: "/cau-chuyen", label: "Câu chuyện" },
  { href: "/ve-chung-toi", label: "Về chúng tôi" },
  { href: "/lien-he", label: "Liên hệ" },
] as const;

export const POLICY_LINKS = [
  { href: "/chinh-sach/van-chuyen", label: "Vận chuyển" },
  { href: "/chinh-sach/doi-tra", label: "Đổi trả" },
  { href: "/chinh-sach/dat-truoc", label: "Đặt trước & đặt cọc" },
  { href: "/chinh-sach/bao-mat", label: "Bảo mật" },
] as const;

/** Danh sách tỉnh/thành theo đơn vị hành chính 2 cấp (sau sắp xếp năm 2025). */
export const PROVINCES = [
  "TP. Hồ Chí Minh",
  "Hà Nội",
  "Đà Nẵng",
  "Hải Phòng",
  "Cần Thơ",
  "Huế",
  "An Giang",
  "Bắc Ninh",
  "Cà Mau",
  "Cao Bằng",
  "Đắk Lắk",
  "Điện Biên",
  "Đồng Nai",
  "Đồng Tháp",
  "Gia Lai",
  "Hà Tĩnh",
  "Hưng Yên",
  "Khánh Hòa",
  "Lai Châu",
  "Lâm Đồng",
  "Lạng Sơn",
  "Lào Cai",
  "Nghệ An",
  "Ninh Bình",
  "Phú Thọ",
  "Quảng Ngãi",
  "Quảng Ninh",
  "Quảng Trị",
  "Sơn La",
  "Tây Ninh",
  "Thái Nguyên",
  "Thanh Hóa",
  "Tuyên Quang",
  "Vĩnh Long",
] as const;

export const PHONE_RE = /^(0|\+84)(3|5|7|8|9)\d{8}$/;
export const cleanPhone = (s: string) => s.replace(/[\s.\-()]/g, "");
