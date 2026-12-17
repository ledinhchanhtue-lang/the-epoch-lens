import type { Metadata } from "next";
import { Be_Vietnam_Pro, Cormorant_Garamond } from "next/font/google";
import "../globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin", "vietnamese"],
  weight: ["600"],
  variable: "--font-cormorant",
  display: "swap",
});
const sans = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-be-vietnam",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Quản trị", template: "%s · Quản trị" },
  robots: { index: false, follow: false },
  icons: { icon: "/media/brand/favicon.svg" },
};

/** Trang quản trị có khung HTML riêng: giao diện sáng, gọn, không hoạ tiết */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" data-theme="light" className={`admin ${serif.variable} ${sans.variable}`}>
      <body className="min-h-dvh bg-canvas text-ivory">{children}</body>
    </html>
  );
}
