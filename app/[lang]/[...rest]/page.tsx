import { notFound } from "next/navigation";

/** Mọi đường dẫn không có trang → hiện trang 404 có giao diện của shop (app/[lang]/not-found.tsx) */
export default function CatchAll() {
  notFound();
}
