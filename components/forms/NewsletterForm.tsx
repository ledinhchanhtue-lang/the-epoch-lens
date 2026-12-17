"use client";

import { useState } from "react";
import { postJson } from "./postJson";

export function NewsletterForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setState("sending");
    const res = await postJson("/api/contact", {
      kind: "newsletter",
      email: String(data.get("email") ?? ""),
      website: String(data.get("website") ?? ""),
    });
    if (res.ok) {
      setState("done");
      setMessage("Đã đăng ký. Câu chuyện tháng tới sẽ đến hộp thư của bạn.");
    } else {
      setState("error");
      setMessage(res.error);
    }
  }

  if (state === "done") return <p className="text-sm text-ok" role="status">{message}</p>;

  return (
    <form onSubmit={onSubmit} className="space-y-2" noValidate>
      <div className="flex">
        <label htmlFor="newsletter-email" className="sr-only">
          Email
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="email@cua-ban.vn"
          className="min-h-11 w-full min-w-0 border border-muted/60 bg-canvas px-3 text-sm text-ivory placeholder:text-muted/70 focus:border-gold focus:outline-none"
        />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        <button
          type="submit"
          disabled={state === "sending"}
          className="min-h-11 shrink-0 border border-l-0 border-gold px-4 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-gold transition-colors hover:bg-gold hover:text-canvas disabled:opacity-50"
        >
          {state === "sending" ? "Đang gửi…" : "Đăng ký"}
        </button>
      </div>
      {state === "error" && (
        <p className="text-sm text-danger" role="alert">
          {message}
        </p>
      )}
    </form>
  );
}
