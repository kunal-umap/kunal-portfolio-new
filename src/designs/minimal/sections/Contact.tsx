import type { ReactNode } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { profile, visibleSocials } from "../../../data/profile";
import { MESSAGE_MAX, useContactForm, type ContactField } from "../../../hooks/useContactForm";
import { cn } from "../../../utils/cn";
import { ResumeLink } from "../../../components/ResumeLink";
import { resume } from "../../../data/resume";
import { Reveal } from "../components/Reveal";
import { SectionBlock } from "../components/SectionBlock";

const inputClass =
  "w-full border-0 border-b border-line bg-transparent px-0 py-3 text-lg text-fg placeholder:text-muted/60 transition-colors focus:border-fg focus:outline-none focus:ring-0 aria-[invalid]:border-red-500";

function Field({ name, label, error, children }: { name: ContactField; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={`contact-${name}`} className="text-xs uppercase tracking-[0.18em] text-muted">
        {label}
      </label>
      {children}
      {error && (
        <p id={`contact-${name}-error`} className="mt-2 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

export function Contact() {
  const form = useContactForm();

  return (
    <SectionBlock id="contact" index={5} label="Contact">
      <Reveal>
        <h3 className="font-serif text-4xl tracking-tight md:text-5xl">Let's talk.</h3>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">
          Hiring for a backend or full-stack role? Leave a note — it goes straight to my inbox and I read every one.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-14 lg:grid-cols-[1fr_14rem]">
        {form.status === "success" ? (
          <div role="status" className="border-l-2 border-accent py-2 pl-6">
            <p className="font-serif text-2xl">Thank you — message received.</p>
            <p className="mt-2 text-muted">I'll reply to the email you gave me.</p>
            <button type="button" onClick={form.reset} className="mt-6 text-sm text-accent underline-offset-4 hover:underline">
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={form.onSubmit} noValidate className="relative space-y-8">
            <input {...form.honeypot} />
            <div className="grid gap-8 sm:grid-cols-2">
              <Field name="name" label="Name" error={form.errors.name}>
                <input {...form.field("name")} autoComplete="name" className={inputClass} placeholder="Your name" />
              </Field>
              <Field name="email" label="Email" error={form.errors.email}>
                <input {...form.field("email")} type="email" autoComplete="email" className={inputClass} placeholder="you@company.com" />
              </Field>
            </div>
            <Field name="company" label="Company (optional)" error={form.errors.company}>
              <input {...form.field("company")} autoComplete="organization" className={inputClass} placeholder="Where you work" />
            </Field>
            <Field name="message" label="Message" error={form.errors.message}>
              <textarea
                {...form.field("message")}
                rows={5}
                maxLength={MESSAGE_MAX}
                className={cn(inputClass, "resize-y")}
                placeholder="The role, the team, and how I can help"
              />
              <p className="mt-1 text-right text-xs text-muted">
                {form.messageLength} / {MESSAGE_MAX}
              </p>
            </Field>

            {form.notice && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                {form.notice}
              </p>
            )}

            <button
              type="submit"
              disabled={form.submitting}
              className="group inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3 text-bg transition-all hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-60"
            >
              {form.submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden /> Sending…
                </>
              ) : (
                <>
                  Send message <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </>
              )}
            </button>
          </form>
        )}

        <aside className="space-y-6 text-sm">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted">Email</p>
            <a href={`mailto:${profile.email}`} className="mt-1 block break-all hover:text-accent">
              {profile.email}
            </a>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted">Phone</p>
            <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="mt-1 block hover:text-accent">
              {profile.phone}
            </a>
          </div>
          {resume && (
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted">Résumé</p>
              <ResumeLink className="mt-1 block hover:text-accent">Download PDF ↓</ResumeLink>
            </div>
          )}
          {visibleSocials.length > 0 && (
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted">Elsewhere</p>
              <ul className="mt-1 space-y-1">
                {visibleSocials.map((s) => (
                  <li key={s.label}>
                    <a href={s.url} target="_blank" rel="noreferrer" className="hover:text-accent">
                      {s.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </SectionBlock>
  );
}
