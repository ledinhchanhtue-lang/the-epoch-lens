import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminConfig } from "./config";

export const SESSION_COOKIE = "tel_admin";
const SESSION_DAYS = 7;

const sha = (s: string) => createHash("sha256").update(s).digest();

/** So sánh chuỗi thời gian hằng (băm trước để độ dài luôn bằng nhau) */
export function safeEqual(a: string, b: string) {
  return timingSafeEqual(sha(a), sha(b));
}

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createSessionToken(now = Date.now()) {
  const { sessionSecret } = adminConfig();
  const exp = now + SESSION_DAYS * 86_400_000;
  const payload = `v1.${exp}`;
  return { value: `${payload}.${sign(payload, sessionSecret)}`, maxAge: SESSION_DAYS * 86_400 };
}

export function verifySessionToken(token: string | undefined, now = Date.now()) {
  const { password, sessionSecret } = adminConfig();
  if (!token || !password || !sessionSecret) return false;
  const [v, exp, mac] = token.split(".");
  if (v !== "v1" || !exp || !mac) return false;
  if (!safeEqual(mac, sign(`${v}.${exp}`, sessionSecret))) return false;
  return Number(exp) > now;
}

export async function isAdmin() {
  return verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value);
}

/** Dùng ở đầu mọi trang và mọi server action của /admin */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

// ───── Giới hạn số lần đăng nhập sai: 5 lần / 15 phút / địa chỉ IP (lưu trong bộ nhớ từng instance) ─────
const FAILS = new Map<string, { count: number; until: number }>();
const MAX_FAILS = 5;
const WINDOW = 15 * 60_000;

export async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}

export function loginBlockedFor(ip: string, now = Date.now()) {
  const f = FAILS.get(ip);
  if (!f || f.until < now) return 0;
  return f.count >= MAX_FAILS ? Math.ceil((f.until - now) / 60_000) : 0;
}

export function recordLoginFail(ip: string, now = Date.now()) {
  const f = FAILS.get(ip);
  if (!f || f.until < now) FAILS.set(ip, { count: 1, until: now + WINDOW });
  else f.count += 1;
}

export function clearLoginFails(ip: string) {
  FAILS.delete(ip);
}
