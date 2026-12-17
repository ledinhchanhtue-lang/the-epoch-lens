import type { Metadata } from "next";
import { Be_Vietnam_Pro, Cormorant_Garamond } from "next/font/google";
import { ContactFab } from "@/components/layout/ContactFab";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Ticker } from "@/components/layout/Ticker";
import { getSite } from "@/lib/content";
import "./globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  style: ["italic", "normal"],
  variable: "--font-cormorant",
  display: "swap",
});
const sans = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-be-vietnam",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "The Epoch Lens · Tí Hon Kể Chuyện",
    template: "%s · The Epoch Lens",
  },
  description:
    "Mô hình tí hon, diorama và đồ fidget làm tay. Không bán nhựa hay gỗ — chúng tôi bán câu chuyện trong lòng bàn tay.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const site = getSite();
  return (
    <html lang="vi" className={`${serif.variable} ${sans.variable}`}>
      <body className="min-h-dvh">
        <a
          href="#noi-dung"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-gold focus:px-4 focus:py-2 focus:text-canvas"
        >
          Bỏ qua tới nội dung chính
        </a>
        <SiteHeader hotline={site.contact.hotline} email={site.contact.email} />
        <Ticker />
        <main id="noi-dung">{children}</main>
        <SiteFooter />
        <ContactFab />
      </body>
    </html>
  );
}
