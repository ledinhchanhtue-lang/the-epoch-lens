"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import type { Product } from "@/lib/content/schema";

export function StatusBadge({
  status,
  preorder,
  className = "",
}: Pick<Product, "status" | "preorder"> & { className?: string }) {
  const { t, eta } = useI18n();
  const label = status === "preorder" && preorder ? `${t.status.preorder} · ${eta(preorder.etaMonth)}` : t.status[status];
  const tone =
    status === "ready"
      ? "border-gold/70 text-gold"
      : status === "preorder"
        ? "border-ivory/40 text-ivory"
        : "border-line text-muted";
  return <span className={`placard inline-block border bg-canvas/80 px-2.5 py-1 backdrop-blur ${tone} ${className}`}>{label}</span>;
}

export function SampleTag({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  return (
    <span className={`placard inline-block bg-canvas/80 px-2 py-1 text-muted backdrop-blur ${className}`}>{t.status.sample}</span>
  );
}
