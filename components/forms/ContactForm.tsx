"use client";

import { useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { buttonClass } from "@/components/ui/Button";
import { postJson } from "./postJson";

const TOPICS = ["dat-lam-rieng", "hoi-san-pham", "hop-tac", "khac"] as const;
const inputCls =
  "w-full border border-muted/60 bg-canvas/60 px-3 text-sm text-ivory placeholder:text-muted/60 focus:border-gold focus:outline-none aria-invalid:border-danger";

export function ContactForm() {
  const { t, lang } = useI18n();
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const get = (k: string) => String(d.get(k) ?? "").trim();
    setState("sending");
    const res = await postJson("/api/contact", t.forms, {
      lang,
      kind: "contact",
      name: get("name"),
      contact: get("contact"),
      topic: get("topic"),
      message: get("message"),
      website: get("website"),
    });
    if (res.ok) {
      setState("done");
      return;
    }
    setState("idle");
    setErrors(res.fieldErrors ?? {});
    setFormError(res.error);
  }

  if (state === "done")
    return (
      <div className="border border-gold/40 bg-surface/50 p-8" role="status">
        <p className="display text-2xl text-gold">{t.forms.sentTitle}</p>
        <p className="mt-2 text-ivory/80">{t.forms.sentBody}</p>
      </div>
    );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="placard mb-2 block text-muted">{t.forms.contactName}</label>
          <input id="c-name" name="name" autoComplete="name" className={`${inputCls} min-h-11`} aria-invalid={!!errors.name} />
          {errors.name && <p className="mt-1 text-sm text-danger">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="c-contact" className="placard mb-2 block text-muted">{t.forms.contactContact}</label>
          <input id="c-contact" name="contact" className={`${inputCls} min-h-11`} aria-invalid={!!errors.contact} />
          {errors.contact && <p className="mt-1 text-sm text-danger">{errors.contact}</p>}
        </div>
      </div>
      <fieldset>
        <legend className="placard mb-2 text-muted">{t.forms.contactTopic}</legend>
        <div className="flex flex-wrap gap-2">
          {TOPICS.map((topic, i) => (
            <label key={topic} className="cursor-pointer border border-line px-4 py-2 text-sm text-ivory/85 has-checked:border-gold has-checked:bg-gold-soft has-focus-visible:outline-2 has-focus-visible:outline-gold">
              <input type="radio" name="topic" value={topic} defaultChecked={i === 0} className="sr-only" />
              {t.forms.topics[topic]}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="c-message" className="placard mb-2 block text-muted">{t.forms.message}</label>
        <textarea id="c-message" name="message" rows={6} maxLength={2000} placeholder={t.forms.messagePlaceholder} className={`${inputCls} py-2`} aria-invalid={!!errors.message} />
        {errors.message && <p className="mt-1 text-sm text-danger">{errors.message}</p>}
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <button type="submit" disabled={state === "sending"} className={buttonClass("solid")}>
        {state === "sending" ? t.forms.sending : t.forms.send}
      </button>
      {formError && <p className="text-sm text-danger" role="alert">{formError}</p>}
    </form>
  );
}
