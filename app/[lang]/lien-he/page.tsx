import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/ContactForm";
import { Eyebrow } from "@/components/ui/Button";
import { getSettings, getText } from "@/lib/content";
import { getI18n, langOf } from "@/lib/i18n/server";

type Props = PageProps<"/[lang]/lien-he">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = getI18n(await langOf(params));
  return { title: t.nav.contact, description: t.meta.contactDescription };
}

export default async function ContactPage({ params }: Props) {
  const lang = await langOf(params);
  const { t } = getI18n(lang);
  const { contact } = getSettings();
  const text = getText(lang);
  const row = "flex justify-between gap-4 border-b border-line py-4 text-sm";
  return (
    <div className="page pt-14">
      <Eyebrow>{text.contact.eyebrow}</Eyebrow>
      <h1 className="display mt-3 text-5xl text-ivory sm:text-6xl">{text.contact.title}</h1>
      {text.contact.intro && <p className="mt-4 max-w-2xl text-ivory/75">{text.contact.intro}</p>}
      <div className="mt-12 grid gap-14 lg:grid-cols-[1.4fr_1fr]">
        <ContactForm />
        <aside className="h-fit border border-line bg-surface/40 p-6">
          <p className="placard text-gold">{t.contact.channels}</p>
          <div className="mt-3">
            <a href={contact.zalo} className={`${row} hover:text-gold`}>
              <span className="text-muted">Zalo</span> <span>{t.contact.messageNow}</span>
            </a>
            <a href={contact.messenger} className={`${row} hover:text-gold`}>
              <span className="text-muted">Messenger</span> <span>{t.contact.messageNow}</span>
            </a>
            <a href={`tel:${contact.hotline.replace(/\s/g, "")}`} className={`${row} hover:text-gold`}>
              <span className="text-muted">{t.contact.hotline}</span> <span>{contact.hotline}</span>
            </a>
            <a href={`mailto:${contact.email}`} className={`${row} hover:text-gold`}>
              <span className="text-muted">{t.contact.email}</span> <span>{contact.email}</span>
            </a>
            <p className={`${row} border-b-0`}>
              <span className="text-muted">{t.contact.response}</span> <span>{text.responseHours}</span>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
