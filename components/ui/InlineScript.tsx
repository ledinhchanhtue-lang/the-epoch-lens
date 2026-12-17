"use client";

/** Script chạy ngay khi trình duyệt đọc HTML (trước lần vẽ đầu) — theo hướng dẫn "Preventing flash" của Next 16. */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
