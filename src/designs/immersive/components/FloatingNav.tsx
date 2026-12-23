import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Download, Menu, X } from "lucide-react";
import { profile, sections } from "../../../data/profile";
import { useActiveSection } from "../../../hooks/useActiveSection";
import { cn } from "../../../utils/cn";
import { scrollToSection } from "../../../utils/scrollToSection";
import { ResumeLink } from "../../../components/ResumeLink";
import { resume } from "../../../data/resume";

const ids = sections.map((s) => s.id);

function Monogram() {
  return (
    <a
      href="#top"
      aria-label="Back to top"
      className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-2 font-display text-xs font-bold text-white"
    >
      {profile.initials}
    </a>
  );
}

/** Desktop: full pill of links. Phones: monogram + current section + a menu sheet. */
export function FloatingNav() {
  const active = useActiveSection(ids);
  const [open, setOpen] = useState(false);
  const activeLabel = sections.find((s) => s.id === active)?.label ?? "Home";

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-3 z-40 flex justify-center px-3 sm:top-4"
    >
      {/* Desktop / tablet */}
      <nav aria-label="Sections" className="glass hidden items-center gap-1 rounded-full p-1.5 shadow-lg shadow-accent/5 md:flex">
        <Monogram />
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            aria-current={active === s.id ? "true" : undefined}
            className={cn(
              "relative rounded-full px-4 py-2 font-display text-sm transition-colors",
              active === s.id ? "text-fg" : "text-muted hover:text-fg",
            )}
          >
            {active === s.id && (
              <motion.span
                layoutId="immersive-nav-pill"
                className="absolute inset-0 -z-10 rounded-full bg-fg/10"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            {s.label}
          </a>
        ))}
        {resume && (
          <>
            <span className="mx-1 h-5 w-px bg-line" aria-hidden />
            <ResumeLink
              label="Download résumé (PDF)"
              className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-accent/20 to-accent-2/20 text-fg transition-transform hover:scale-110"
            >
              <Download className="size-4" aria-hidden />
            </ResumeLink>
          </>
        )}
      </nav>

      {/* Phones */}
      <div className="w-full md:hidden">
        <div className="glass flex items-center gap-3 rounded-full p-1.5 pr-2 shadow-lg shadow-accent/5">
          <Monogram />
          <AnimatePresence mode="wait">
            <motion.span
              key={activeLabel}
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -8, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex-1 font-display text-sm text-fg"
            >
              {activeLabel}
            </motion.span>
          </AnimatePresence>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="immersive-mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-9 place-items-center rounded-full bg-fg/10"
          >
            {open ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />}
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <motion.nav
              id="immersive-mobile-menu"
              aria-label="Sections"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="mt-2 origin-top rounded-3xl border border-line bg-bg/90 p-2 shadow-2xl shadow-accent/10 backdrop-blur-xl"
            >
              <ul>
                {sections.map((s, i) => (
                  <motion.li key={s.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * i }}>
                    <a
                      href={`#${s.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        setOpen(false);
                        scrollToSection(s.id);
                      }}
                      className={cn(
                        "flex items-center justify-between rounded-2xl px-4 py-3.5 font-display text-lg",
                        active === s.id ? "bg-fg/10 text-fg" : "text-muted",
                      )}
                    >
                      {s.label}
                      <span className="text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                    </a>
                  </motion.li>
                ))}
                {resume && (
                  <li className="mt-1 border-t border-line pt-1">
                    <ResumeLink
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between rounded-2xl px-4 py-3.5 font-display text-lg text-accent"
                    >
                      Download résumé
                      <Download className="size-4" aria-hidden />
                    </ResumeLink>
                  </li>
                )}
              </ul>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
}
