import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { profile, sections } from "../../../data/profile";
import { useActiveSection } from "../../../hooks/useActiveSection";
import { cn } from "../../../utils/cn";
import { scrollToSection } from "../../../utils/scrollToSection";
import { ResumeLink } from "../../../components/ResumeLink";
import { resume } from "../../../data/resume";

const ids = sections.map((s) => s.id);

export function Header() {
  const active = useActiveSection(ids);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-colors duration-300",
        scrolled || menuOpen ? "border-line bg-bg/85 backdrop-blur-md" : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <a href="#top" className="font-serif text-lg tracking-tight">
          {profile.name}
        </a>

        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex gap-7 text-sm">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  aria-current={active === s.id ? "true" : undefined}
                  className={cn(
                    "relative py-1 transition-colors hover:text-fg",
                    active === s.id ? "text-fg" : "text-muted",
                  )}
                >
                  {s.label}
                  <span
                    className={cn(
                      "absolute -bottom-0.5 left-0 h-px bg-accent transition-all duration-300",
                      active === s.id ? "w-full" : "w-0",
                    )}
                  />
                </a>
              </li>
            ))}
            {resume && (
              <li className="border-l border-line pl-7">
                <ResumeLink className="py-1 text-accent underline-offset-4 hover:underline">Résumé ↓</ResumeLink>
              </li>
            )}
          </ul>
        </nav>

        <button
          type="button"
          className="-mr-2 px-2 py-2 text-sm text-muted hover:text-fg md:hidden"
          aria-expanded={menuOpen}
          aria-controls="minimal-mobile-nav"
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="minimal-mobile-nav"
            aria-label="Sections"
            // Clip-path reveal, not height: animating to "auto" makes Motion measure layout and
            // restore the scroll position, which cancels the scroll to the tapped section.
            initial={{ clipPath: "inset(0 0 100% 0)", opacity: 0 }}
            animate={{ clipPath: "inset(0 0 0% 0)", opacity: 1 }}
            exit={{ clipPath: "inset(0 0 100% 0)", opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-full overflow-hidden border-y border-line bg-bg shadow-lg shadow-black/5 md:hidden"
          >
            <ul className="mx-auto max-w-5xl px-6 py-2">
              {sections.map((s, i) => (
                <li key={s.id} className="border-b border-line last:border-0">
                  <a
                    href={`#${s.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setMenuOpen(false);
                      scrollToSection(s.id);
                    }}
                    aria-current={active === s.id ? "true" : undefined}
                    className="flex items-baseline gap-4 py-4"
                  >
                    <span className="w-6 shrink-0 font-serif text-sm italic text-accent">{String(i + 1).padStart(2, "0")}</span>
                    <span className={cn("font-serif text-2xl", active === s.id ? "text-fg" : "text-fg/70")}>{s.label}</span>
                  </a>
                </li>
              ))}
              {resume && (
                <li>
                  <ResumeLink onClick={() => setMenuOpen(false)} className="flex items-baseline gap-4 py-4">
                    <span className="w-6 shrink-0 font-serif text-sm italic text-accent">↓</span>
                    <span className="font-serif text-2xl text-accent">Download résumé</span>
                  </ResumeLink>
                </li>
              )}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
