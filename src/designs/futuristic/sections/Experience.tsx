import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { profile } from "../../../data/profile";
import { cn } from "../../../utils/cn";
import { Chip, Panel } from "../components/Panel";
import { SectionShell } from "../components/SectionShell";

export function Experience() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const role = profile.experience[active];

  // Roving focus: arrow keys move between logs, as in a native tab list.
  const onKeyDown = (e: KeyboardEvent) => {
    const delta = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (active + delta + profile.experience.length) % profile.experience.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <SectionShell id="experience" code="[02] // EXPERIENCE" title="Mission log">
      <div className="grid gap-4 md:grid-cols-[16rem_1fr]">
        <div role="tablist" aria-label="Roles" aria-orientation="vertical" onKeyDown={onKeyDown} className="grid grid-cols-3 gap-2 md:flex md:flex-col">
          {profile.experience.map((r, i) => (
            <button
              key={r.company}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              role="tab"
              id={`log-tab-${i}`}
              aria-selected={i === active}
              aria-controls="log-panel"
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className={cn(
                "hud-frame min-w-0 border px-3 py-3 text-left transition-colors md:px-4",
                i === active ? "border-accent/60 bg-accent/[0.07]" : "border-line hover:border-accent/30",
              )}
            >
              <span className="block truncate font-mono text-[10px] uppercase tracking-widest text-muted">
                <span className="hidden md:inline">log-{String(i + 1).padStart(2, "0")} · </span>
                {r.years}
              </span>
              <span className={cn("mt-1 block truncate font-grotesk font-medium", i === active ? "text-accent" : "text-fg")}>
                <span className="md:hidden">{r.companyShort}</span>
                <span className="hidden md:inline">{r.company}</span>
              </span>
            </button>
          ))}
        </div>

        <Panel className="min-h-[22rem] p-5 md:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              id="log-panel"
              role="tabpanel"
              aria-labelledby={`log-tab-${active}`}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
            >
              <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
                {role.period} · {role.location}
              </p>
              <h3 className="mt-2 font-grotesk text-2xl font-semibold tracking-tight">
                {role.role} <span className="text-accent">@ {role.company}</span>
              </h3>
              <p className="mt-2 text-muted">{role.summary}</p>
              <ul className="mt-6 space-y-3">
                {role.highlights.map((h, i) => (
                  <motion.li
                    key={h}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i }}
                    className="flex gap-3 text-[0.95rem] leading-relaxed"
                  >
                    <span className="mt-0.5 font-mono text-accent">›</span>
                    <span>{h}</span>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-2">
                {role.stack.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </Panel>
      </div>
    </SectionShell>
  );
}
