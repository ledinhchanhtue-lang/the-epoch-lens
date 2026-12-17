import { z } from "zod";
import { getUi, type UiDict } from "@/lib/content";
import { hasLocale } from "@/lib/i18n/config";
import { forwardToWebhook, rateLimited, clientIp, zodFieldErrors } from "@/lib/server/api";

const schema = (t: UiDict) =>
  z.discriminatedUnion("kind", [
    z.object({
      kind: z.literal("newsletter"),
      email: z.email(t.validation.email),
      website: z.string().max(0).optional(),
    }),
    z.object({
      kind: z.literal("contact"),
      name: z.string().trim().min(2, t.validation.contactName).max(80),
      contact: z.string().trim().min(6, t.validation.contactContact).max(120),
      topic: z.enum(["dat-lam-rieng", "hoi-san-pham", "hop-tac", "khac"]),
      message: z.string().trim().min(10, t.validation.contactMessage).max(2000),
      website: z.string().max(0).optional(),
    }),
  ]);

export async function POST(req: Request) {
  const raw = await req.json().catch(() => null);
  const lang = hasLocale(raw?.lang) ? raw.lang : "vi";
  const t = getUi(lang);
  if (rateLimited(`contact:${clientIp(req)}`, 5)) {
    return Response.json({ error: t.api.tooFast }, { status: 429 });
  }
  const parsed = schema(t).safeParse(raw);
  if (!parsed.success) {
    return Response.json(
      { error: t.api.checkFields, fieldErrors: zodFieldErrors(parsed.error) },
      { status: 400 },
    );
  }
  const { website, ...data } = parsed.data;
  void website;
  const fwd = await forwardToWebhook(process.env.CONTACT_WEBHOOK_URL, {
    ...data,
    language: lang,
    receivedAt: new Date().toISOString(),
  });
  if (!fwd.ok) return Response.json({ error: t.api.contactFailed }, { status: 502 });
  return Response.json({ ok: true, demo: fwd.demo });
}
