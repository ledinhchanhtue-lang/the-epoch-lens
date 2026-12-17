import type { Product } from "@/lib/content/schema";
import { formatEta } from "@/lib/format";

export function StatusBadge({
  status,
  preorder,
  className = "",
}: Pick<Product, "status" | "preorder"> & { className?: string }) {
  const label =
    status === "ready"
      ? "Ready to ship"
      : status === "preorder"
        ? `Pre-order · ${preorder ? formatEta(preorder.etaMonth) : ""}`
        : "Sold out";
  const tone =
    status === "ready"
      ? "border-gold/70 text-gold"
      : status === "preorder"
        ? "border-ivory/40 text-ivory"
        : "border-line text-muted";
  return <span className={`placard inline-block border bg-canvas/80 px-2.5 py-1 backdrop-blur ${tone} ${className}`}>{label}</span>;
}

export function SampleTag({ className = "" }: { className?: string }) {
  return (
    <span className={`placard inline-block bg-canvas/80 px-2 py-1 text-muted backdrop-blur ${className}`}>Mẫu</span>
  );
}
