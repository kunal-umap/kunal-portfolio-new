import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Send } from "lucide-react";
import { profile, visibleSocials } from "../../../data/profile";
import { MESSAGE_MAX, useContactForm, type ContactField } from "../../../hooks/useContactForm";
import { ResumeLink } from "../../../components/ResumeLink";
import { resume } from "../../../data/resume";
import { Panel } from "../components/Panel";
import { SectionShell } from "../components/SectionShell";

const inputClass =
  "w-full border border-line bg-bg/60 px-3 py-2.5 font-mono text-sm text-fg placeholder:text-muted/50 transition-colors focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/40 aria-[invalid]:border-accent-2";

function Field({ name, label, error, children }: { name: ContactField; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={`contact-${name}`} className="mb-1.5 block font-mono text-[11px] uppercase tracking-widest text-muted">
        <span className="text-accent">&gt;</span> {label}
      </label>
      {children}
      {error && (
        <p id={`contact-${name}-error`} className="mt-1.5 font-mono text-xs text-accent-2">
          ! {error}
        </p>
      )}
    </div>
  );
}

export function Contact() {
  const form = useContactForm();

  return (
    <SectionShell id="contact" code="[05] // CONTACT" title="Open a channel">
      <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
        <Panel>
          <div className="flex items-center justify-between border-b border-line px-5 py-2.5 font-mono text-[11px] uppercase tracking-widest text-muted">
            <span>channel://{profile.shortName.toLowerCase()}</span>
            <span className="flex items-center gap-1.5 text-accent">
              <span className="size-1.5 rounded-full bg-accent" /> direct to inbox
            </span>
          </div>

          {form.status === "success" ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} role="status" className="space-y-2 p-8 font-mono text-sm">
              <p className="text-accent">&gt; transmission complete</p>
              <p className="text-muted">&gt; message stored in inbox · reply will be sent to your email</p>
              <button type="button" onClick={form.reset} className="mt-6 border border-line px-4 py-2 text-xs uppercase tracking-widest hover:border-accent/60">
                New transmission
              </button>
            </motion.div>
          ) : (
            <form onSubmit={form.onSubmit} noValidate className="relative space-y-5 p-5 md:p-7">
              <input {...form.honeypot} />
              <p className="text-sm text-muted">Recruiting for a backend or full-stack role? Send the details — messages land directly in my inbox.</p>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field name="name" label="name" error={form.errors.name}>
                  <input {...form.field("name")} autoComplete="name" className={inputClass} placeholder="Ada Lovelace" />
                </Field>
                <Field name="email" label="email" error={form.errors.email}>
                  <input {...form.field("email")} type="email" autoComplete="email" className={inputClass} placeholder="ada@company.com" />
                </Field>
              </div>
              <Field name="company" label="company [optional]" error={form.errors.company}>
                <input {...form.field("company")} autoComplete="organization" className={inputClass} placeholder="Analytical Engines Ltd." />
              </Field>
              <Field name="message" label="message" error={form.errors.message}>
                <textarea {...form.field("message")} rows={6} maxLength={MESSAGE_MAX} className={`${inputClass} resize-y`} placeholder="Role, team, stack, timeline…" />
              </Field>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="font-mono text-[11px] text-muted">
                  {form.messageLength}/{MESSAGE_MAX} bytes
                </span>
                <button
                  type="submit"
                  disabled={form.submitting}
                  className="flex items-center gap-2 bg-accent px-5 py-3 font-mono text-xs font-semibold uppercase tracking-widest text-on-accent transition-shadow hover:shadow-[0_0_30px_-4px_var(--accent)] disabled:opacity-60"
                >
                  <Send className="size-4" aria-hidden />
                  {form.submitting ? "Transmitting…" : "Transmit"}
                </button>
              </div>

              {form.notice && (
                <p role="alert" className="font-mono text-xs text-accent-2">
                  ! {form.notice}
                </p>
              )}
            </form>
          )}
        </Panel>

        <Panel className="p-5 font-mono text-xs">
          <p className="uppercase tracking-widest text-muted">Direct lines</p>
          <dl className="mt-4 space-y-4">
            <div>
              <dt className="text-muted">email</dt>
              <dd>
                <a href={`mailto:${profile.email}`} className="break-all text-accent hover:underline">
                  {profile.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-muted">phone</dt>
              <dd>
                <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="text-fg hover:text-accent">
                  {profile.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-muted">location</dt>
              <dd className="text-fg">{profile.location}</dd>
            </div>
            {resume && (
              <div>
                <dt className="text-muted">resume</dt>
                <dd>
                  <ResumeLink className="text-accent hover:underline">download .pdf ↓</ResumeLink>
                </dd>
              </div>
            )}
            {visibleSocials.map((s) => (
              <div key={s.label}>
                <dt className="text-muted">{s.label.toLowerCase()}</dt>
                <dd>
                  <a href={s.url} target="_blank" rel="noreferrer" className="text-fg hover:text-accent">
                    open ↗
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>
    </SectionShell>
  );
}
