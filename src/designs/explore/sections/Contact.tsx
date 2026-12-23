import type { ReactNode } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { profile } from "../../../data/profile";
import { ResumeLink } from "../../../components/ResumeLink";
import { MESSAGE_MAX, useContactForm, type ContactField } from "../../../hooks/useContactForm";

const inputClass =
  "w-full rounded-xl border-2 border-line bg-bg/60 px-3 py-2.5 text-fg placeholder:text-muted/60 focus:border-accent focus:outline-none aria-[invalid]:border-red-400";

function Field({ name, label, error, children }: { name: ContactField; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={`contact-${name}`} className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted">
        {label}
      </label>
      {children}
      {error && (
        <p id={`contact-${name}-error`} className="mt-1 text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

export function Contact() {
  const form = useContactForm();

  if (form.status === "success") {
    return (
      <div role="status" className="py-6 text-center">
        <CheckCircle2 className="mx-auto size-12 text-accent-2" aria-hidden />
        <p className="mt-3 font-display text-xl font-bold">Signal sent!</p>
        <p className="mt-1 text-sm text-muted">It's in my inbox — I'll reply to your email.</p>
        <button type="button" onClick={form.reset} className="mt-4 rounded-full border-2 border-line px-4 py-2 text-sm font-semibold">
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={form.onSubmit} noValidate className="relative space-y-3">
      <input {...form.honeypot} />
      <p className="text-sm text-muted">
        Hiring for a backend or full-stack role? The lighthouse forwards your message straight to me — or email{" "}
        <a href={`mailto:${profile.email}`} className="font-semibold text-accent">
          {profile.email}
        </a>
        .
      </p>
      <ResumeLink className="inline-block text-sm font-semibold text-accent underline-offset-4 hover:underline">Prefer a PDF? Download my résumé ↓</ResumeLink>
      <Field name="name" label="Name" error={form.errors.name}>
        <input {...form.field("name")} autoComplete="name" className={inputClass} />
      </Field>
      <Field name="email" label="Email" error={form.errors.email}>
        <input {...form.field("email")} type="email" autoComplete="email" className={inputClass} />
      </Field>
      <Field name="company" label="Company (optional)" error={form.errors.company}>
        <input {...form.field("company")} autoComplete="organization" className={inputClass} />
      </Field>
      <Field name="message" label="Message" error={form.errors.message}>
        <textarea {...form.field("message")} rows={4} maxLength={MESSAGE_MAX} className={`${inputClass} resize-y`} />
      </Field>
      {form.notice && (
        <p role="alert" className="text-sm text-red-500">
          {form.notice}
        </p>
      )}
      <button
        type="submit"
        disabled={form.submitting}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 font-display font-bold text-on-accent shadow-[0_4px_0_0_rgb(0_0_0/0.25)] transition-transform active:translate-y-0.5 disabled:opacity-60"
      >
        {form.submitting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
        {form.submitting ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
