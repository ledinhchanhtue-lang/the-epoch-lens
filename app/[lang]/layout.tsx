import type { Metadata } from "next";
import { Be_Vietnam_Pro, Cormorant_Garamond } from "next/font/google";
import { I18nProvider } from "@/components/i18n/I18nProvider";
import { ContactFab } from "@/components/layout/ContactFab";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Ticker } from "@/components/layout/Ticker";
import { InlineScript } from "@/components/ui/InlineScript";
import { getSettings, getText, getUi } from "@/lib/content";
import { LOCALES } from "@/lib/i18n/config";
import { langOf } from "@/lib/i18n/server";
import { THEME_KEY } from "@/lib/theme-key";
import "../globals.css";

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

/** Địa chỉ web gốc (cho ảnh chia sẻ). Trên Vercel tự lấy tên miền chính. */
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
/** Biểu tượng tab mặc định khi chủ shop chưa tải favicon riêng */
const DEFAULT_FAVICON = "/media/brand/favicon.svg";

export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const lang = await langOf(params);
  const s = getSettings();
  return {
    title: { default: `${s.brandName} · ${s.concept}`, template: `%s · ${s.brandName}` },
    description: getText(lang).seoDescription,
    alternates: { languages: { vi: "/", en: "/en" } },
    metadataBase: new URL(SITE_URL),
    // iPhone không nhận SVG → chỉ khai báo apple icon khi chủ shop đã tải ảnh PNG riêng
    icons: { icon: s.favicon ?? DEFAULT_FAVICON, ...(s.favicon ? { apple: s.favicon } : {}) },
    openGraph: {
      siteName: s.brandName,
      type: "website",
      locale: lang === "vi" ? "vi_VN" : "en_US",
      ...(s.shareImage ? { images: [{ url: s.shareImage, width: 1200, height: 630 }] } : {}),
    },
  };
}

/** Áp giao diện sáng/tối đã chọn trước khi trang hiện ra — không bị nháy màu */
const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");document.documentElement.dataset.theme=t==="light"?"light":"dark"}catch(e){}`;

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const lang = await langOf(params);
  const s = getSettings();
  const ui = getUi(lang);
  return (
    <html lang={lang} data-theme="dark" suppressHydrationWarning className={`${serif.variable} ${sans.variable}`}>
      <head>
        <InlineScript html={THEME_SCRIPT} />
      </head>
      <body className="min-h-dvh">
        <I18nProvider lang={lang} ui={ui}>
          <a
            href="#noi-dung"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-gold focus:px-4 focus:py-2 focus:text-canvas"
          >
            {ui.a11y.skip}
          </a>
          <SiteHeader
            hotline={s.contact.hotline}
            email={s.contact.email}
            brandName={s.brandName}
            concept={s.concept}
            tagline={getText(lang).menuTagline}
            logo={{ logo: s.logo, logoOnLight: s.logoOnLight, logoShowName: s.logoShowName }}
          />
          <Ticker lang={lang} />
          <main id="noi-dung">{children}</main>
          <SiteFooter lang={lang} />
          <ContactFab lang={lang} />
        </I18nProvider>
      </body>
    </html>
  );
}
