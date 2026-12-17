import { ChatIcon } from "@/components/ui/icons";
import { getSettings, getText } from "@/lib/content";
import type { Lang } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";

/** Nút liên hệ nổi góc phải dưới. Dùng Popover API gốc: tự đóng khi bấm ra ngoài hoặc nhấn Esc. */
export function ContactFab({ lang }: { lang: Lang }) {
  const { contact } = getSettings();
  const text = getText(lang);
  const { t, fill } = getI18n(lang);
  const item = "flex items-center justify-between border-b border-line py-3 text-sm text-ivory/85 transition-colors hover:text-gold";
  return (
    <>
      <button
        type="button"
        popoverTarget="contact-popover"
        aria-label={t.a11y.quickContact}
        className="fixed bottom-5 right-5 z-30 grid size-13 place-items-center rounded-full border border-gold/60 bg-canvas/90 text-gold shadow-[0_8px_30px_rgb(0_0_0/0.45)] backdrop-blur transition-colors duration-300 hover:border-gold hover:bg-gold hover:text-canvas"
      >
        <ChatIcon width={22} height={22} />
      </button>
      <div
        id="contact-popover"
        popover="auto"
        style={{ inset: "auto 1.25rem 5.5rem auto", margin: 0 }}
        className="w-72 border border-line bg-surface p-5 text-ivory shadow-[0_20px_50px_rgb(0_0_0/0.5)]"
      >
        <p className="placard text-gold">{text.contactFab.title}</p>
        <p className="mt-2 text-sm text-muted">
          {text.contactFab.body} {t.contact.response}: {text.responseHours}.
        </p>
        <div className="mt-3">
          <a href={contact.zalo} className={item}>
            {t.contact.viaZalo} <span aria-hidden>→</span>
          </a>
          <a href={contact.messenger} className={item}>
            {t.contact.viaMessenger} <span aria-hidden>→</span>
          </a>
          <a href={`tel:${contact.hotline.replace(/\s/g, "")}`} className={`${item} border-b-0`}>
            {fill(t.contact.call, { phone: contact.hotline })} <span aria-hidden>→</span>
          </a>
        </div>
      </div>
    </>
  );
}
