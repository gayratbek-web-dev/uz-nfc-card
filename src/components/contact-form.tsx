"use client";

import { useActionState } from "react";
import { CircleCheck, Send } from "lucide-react";
import { sendContact, type ContactState } from "@/app/actions/contact";
import type { Dictionary } from "@/lib/i18n";
import type { Theme } from "@/lib/themes";

type Labels = Pick<
  Dictionary,
  | "contactTitle"
  | "contactSubtitle"
  | "formName"
  | "formContact"
  | "formMessage"
  | "formSend"
  | "formSending"
  | "formSent"
  | "formError"
  | "formInvalid"
>;

export function ContactForm({
  slug,
  labels: l,
  theme: t,
  accent,
  accentText,
}: {
  slug: string;
  labels: Labels;
  theme: Theme;
  accent: string;
  accentText: string;
}) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, { status: "idle" });
  const inputClass = `w-full rounded-xl px-3.5 py-3 text-[15px] outline-none focus:ring-2 ${t.input}`;

  if (state.status === "sent") {
    return (
      <div className={`mt-5 flex items-center gap-3 rounded-2xl p-4 ${t.card}`} role="status">
        <CircleCheck className="size-6 shrink-0 text-emerald-500" aria-hidden />
        <p className="text-[15px] font-semibold">{l.formSent}</p>
      </div>
    );
  }

  return (
    <form action={action} className={`mt-5 rounded-2xl p-4 ${t.card}`}>
      <h2 className="text-base font-bold">{l.contactTitle}</h2>
      <p className={`mt-0.5 text-[13px] ${t.muted}`}>{l.contactSubtitle}</p>

      <input type="hidden" name="slug" value={slug} />
      {/* Honeypot for bots: hidden from people and screen readers. */}
      <div className="hidden" aria-hidden>
        <label>
          Website <input name="company_site" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="mt-3 grid gap-2.5">
        <label className="grid gap-1">
          <span className="sr-only">{l.formName}</span>
          <input name="name" required maxLength={80} autoComplete="name" defaultValue={state.values?.name} placeholder={l.formName} className={inputClass} />
        </label>
        <label className="grid gap-1">
          <span className="sr-only">{l.formContact}</span>
          <input
            name="contact"
            required
            maxLength={80}
            autoComplete="tel"
            inputMode="tel"
            defaultValue={state.values?.contact}
            placeholder={l.formContact}
            className={inputClass}
          />
        </label>
        <label className="grid gap-1">
          <span className="sr-only">{l.formMessage}</span>
          <textarea name="message" rows={3} maxLength={1000} defaultValue={state.values?.message} placeholder={l.formMessage} className={`${inputClass} resize-none`} />
        </label>
      </div>

      {(state.status === "error" || state.status === "invalid") && (
        <p role="alert" className="mt-2.5 text-[13px] font-medium text-red-500">
          {state.status === "invalid" ? l.formInvalid : l.formError}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-[15px] font-bold transition active:scale-[0.98] disabled:opacity-60"
        style={{ background: accent, color: accentText }}
      >
        <Send className="size-4" aria-hidden />
        {pending ? l.formSending : l.formSend}
      </button>
    </form>
  );
}
