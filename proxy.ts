import { NextResponse, type NextRequest } from "next/server";

/**
 * Đa ngôn ngữ theo đường dẫn:
 *   /cua-hang      → hiển thị bản tiếng Việt (viết lại ngầm thành /vi/cua-hang)
 *   /en/cua-hang   → bản tiếng Anh
 *   /vi/cua-hang   → chuyển hướng về /cua-hang cho gọn
 * Bỏ qua API, trang quản trị, file tĩnh.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/en" || pathname.startsWith("/en/")) return NextResponse.next();

  const url = request.nextUrl.clone();
  if (pathname === "/vi" || pathname.startsWith("/vi/")) {
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  url.pathname = pathname === "/" ? "/vi" : `/vi${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!api|admin|_next|media|favicon\\.ico|robots\\.txt|sitemap\\.xml|.*\\..*).*)"],
};
