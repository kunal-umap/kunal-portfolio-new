import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Download, Loader2, Mail, Phone, Send } from "lucide-react";
import { profile, visibleSocials } from "../../../data/profile";
import { MESSAGE_MAX, useContactForm, type ContactField } from "../../../hooks/useContactForm";
import { ResumeLink } from "../../../components/ResumeLink";
import { SectionHeading } from "../components/SectionHeading";

const inputClass =
  "peer w-full rounded-2xl border border-line bg-bg/40 px-4 pb-2.5 pt-6 text-fg placeholder-transparent transition-all focus:border-accent focus:bg-bg/60 focus:outline-none focus:ring-4 focus:ring-accent/15 aria-[invalid]:border-pink-500";

/** Input with a label that floats up on focus or when filled. */
function FloatingField({ name, label, error, children }: { name: ContactField; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <div className="relative">
        {children}
        <label
          htmlFor={`contact-${name}`}
          className="pointer-events-none absolute left-4 top-2 text-xs text-muted transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:top-2 peer-focus:text-xs peer-focus:text-accent"
        >
          {label}
        </label>
      </div>
      {error && (
        <p id={`contact-${name}-error`} className="mt-1.5 pl-1 text-sm text-pink-600 dark:text-pink-400">
          {error}
        </p>
      )}
    </div>
  );
}

export function Contact() {
  const form = useContactForm();

  return (
    <section id="contact" aria-labelledby="contact-title" className="py-16 md:py-32">
      <SectionHeading id="contact" eyebrow="Contact" title="Let's build something." />

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="glass relative overflow-hidden rounded-3xl p-6 md:p-10"
        >
          <AnimatePresence mode="wait">
            {form.status === "success" ? (
              <motion.div
                key="done"
                role="status"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center py-12 text-center"
              >
                <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 15 }}>
                  <CheckCircle2 className="size-16 text-accent" aria-hidden />
                </motion.span>
                <p className="mt-6 font-display text-2xl font-semibold">Message received</p>
                <p className="mt-2 text-muted">Thanks for reaching out — I'll reply to your email.</p>
                <button type="button" onClick={form.reset} className="glass mt-8 rounded-full px-5 py-2.5 text-sm">
                  Send another
                </button>
              </motion.div>
            ) : (
              <motion.form key="form" exit={{ opacity: 0 }} onSubmit={form.onSubmit} noValidate className="relative space-y-5">
                <input {...form.honeypot} />
                <div className="grid gap-5 sm:grid-cols-2">
                  <FloatingField name="name" label="Your name" error={form.errors.name}>
                    <input {...form.field("name")} autoComplete="name" placeholder="Your name" className={inputClass} />
                  </FloatingField>
                  <FloatingField name="email" label="Work email" error={form.errors.email}>
                    <input {...form.field("email")} type="email" autoComplete="email" placeholder="Work email" className={inputClass} />
                  </FloatingField>
                </div>
                <FloatingField name="company" label="Company (optional)" error={form.errors.company}>
                  <input {...form.field("company")} autoComplete="organization" placeholder="Company" className={inputClass} />
                </FloatingField>
                <FloatingField name="message" label="Tell me about the role" error={form.errors.message}>
                  <textarea {...form.field("message")} rows={5} maxLength={MESSAGE_MAX} placeholder="Message" className={`${inputClass} resize-y`} />
                </FloatingField>

                {form.notice && (
                  <p role="alert" className="text-sm text-pink-600 dark:text-pink-400">
                    {form.notice}
                  </p>
                )}

                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-muted">
                    {form.messageLength}/{MESSAGE_MAX}
                  </span>
                  <button
                    type="submit"
                    disabled={form.submitting}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-2 px-7 py-3.5 font-display font-medium text-white shadow-lg shadow-accent/30 transition-transform hover:scale-[1.03] disabled:scale-100 disabled:opacity-60"
                  >
                    {form.submitting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
                    {form.submitting ? "Sending…" : "Send message"}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.aside
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="flex flex-col gap-4"
        >
          <a href={`mailto:${profile.email}`} className="glass group flex items-center gap-4 rounded-3xl p-5 transition-transform hover:-translate-y-1">
            <span className="grid size-11 place-items-center rounded-2xl bg-accent/15 text-accent">
              <Mail className="size-5" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-xs text-muted">Email</span>
              <span className="block truncate font-medium">{profile.email}</span>
            </span>
          </a>
          <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="glass group flex items-center gap-4 rounded-3xl p-5 transition-transform hover:-translate-y-1">
            <span className="grid size-11 place-items-center rounded-2xl bg-accent-2/15 text-accent-2">
              <Phone className="size-5" aria-hidden />
            </span>
            <span>
              <span className="block text-xs text-muted">Phone</span>
              <span className="block font-medium">{profile.phone}</span>
            </span>
          </a>
          <ResumeLink className="glass group flex items-center gap-4 rounded-3xl p-5 transition-transform hover:-translate-y-1">
            <span className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-accent/20 to-accent-2/20 text-accent">
              <Download className="size-5" aria-hidden />
            </span>
            <span>
              <span className="block text-xs text-muted">Résumé</span>
              <span className="block font-medium">Download PDF</span>
            </span>
          </ResumeLink>
          {visibleSocials.length > 0 && (
            <div className="glass flex flex-wrap gap-2 rounded-3xl p-5">
              {visibleSocials.map((s) => (
                <a key={s.label} href={s.url} target="_blank" rel="noreferrer" className="rounded-full bg-fg/5 px-4 py-2 text-sm hover:bg-accent/15 hover:text-accent">
                  {s.label} ↗
                </a>
              ))}
            </div>
          )}
        </motion.aside>
      </div>
    </section>
  );
}
