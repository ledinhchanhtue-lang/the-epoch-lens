import type { z } from "zod";

/** Giới hạn tần suất đơn giản trong bộ nhớ: tối đa `max` lần mỗi phút cho mỗi khoá. */
const hits = new Map<string, number[]>();
export function rateLimited(key: string, max: number, windowMs = 60_000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > max;
}

export function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

export function zodFieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of error.issues) {
    const k = i.path.join(".") || "_";
    out[k] ??= i.message;
  }
  return out;
}

/**
 * Chuyển dữ liệu sang webhook (Google Apps Script → Google Sheet + email).
 * Chưa cấu hình URL → chế độ demo: chỉ ghi log ở server, vẫn trả thành công.
 */
export async function forwardToWebhook(url: string | undefined, payload: unknown) {
  if (!url) {
    console.info("[demo] Chưa cấu hình webhook — dữ liệu nhận được:", JSON.stringify(payload));
    return { ok: true as const, demo: true };
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });
    return res.ok ? { ok: true as const, demo: false } : { ok: false as const };
  } catch (e) {
    console.error("Webhook lỗi:", e);
    return { ok: false as const };
  }
}
