import { z } from "zod";
import { forwardToWebhook, rateLimited, clientIp, zodFieldErrors } from "@/lib/server/api";

const schema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("newsletter"),
    email: z.email("Email chưa đúng định dạng"),
    website: z.string().max(0).optional(),
  }),
  z.object({
    kind: z.literal("contact"),
    name: z.string().trim().min(2, "Nhập tên của bạn").max(80),
    contact: z.string().trim().min(6, "Nhập số điện thoại hoặc email").max(120),
    topic: z.enum(["dat-lam-rieng", "hoi-san-pham", "hop-tac", "khac"]),
    message: z.string().trim().min(10, "Nội dung ít nhất 10 ký tự").max(2000),
    website: z.string().max(0).optional(),
  }),
]);

export async function POST(req: Request) {
  if (rateLimited(`contact:${clientIp(req)}`, 5)) {
    return Response.json({ error: "Bạn gửi hơi nhanh. Đợi một phút rồi thử lại." }, { status: 429 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json(
      { error: "Kiểm tra lại các ô được đánh dấu.", fieldErrors: zodFieldErrors(parsed.error) },
      { status: 400 },
    );
  }
  const { website, ...data } = parsed.data;
  void website;
  const fwd = await forwardToWebhook(process.env.CONTACT_WEBHOOK_URL, { ...data, receivedAt: new Date().toISOString() });
  if (!fwd.ok) return Response.json({ error: "Chưa gửi được. Thử lại sau ít phút hoặc nhắn qua Zalo." }, { status: 502 });
  return Response.json({ ok: true, demo: fwd.demo });
}
