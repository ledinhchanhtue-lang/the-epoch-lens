export { formatDate, formatEta, formatVnd } from "./i18n/ui";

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

/** Menu chính — nhãn lấy từ content/ui (nav.*) */
export const NAV = [
  { href: "/", key: "home" },
  { href: "/cua-hang", key: "shop" },
  { href: "/cau-chuyen", key: "stories" },
  { href: "/ve-chung-toi", key: "about" },
  { href: "/lien-he", key: "contact" },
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
