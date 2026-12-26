import { useState } from "react";
import { motion } from "motion/react";
import { ProjectCardActions } from "../../../components/ProjectCardActions";
import { usePhoneLimit } from "../../../hooks/usePhoneLimit";
import { ProjectModal } from "../../../components/project-modal/ProjectModal";
import { profile } from "../../../data/profile";
import { cn } from "../../../utils/cn";
import { HudImage } from "../components/HudImage";
import { Chip, Panel } from "../components/Panel";
import { SectionShell } from "../components/SectionShell";

// Two per row. With an odd number of projects the first spans the full row (wider, shorter image) so the
// rest pair up and no card is left on its own — the same rule as the Minimal design.
const featureFirst = profile.projects.length % 2 === 1;

export function Projects() {
  const [open, setOpen] = useState<number | null>(null);
  const more = usePhoneLimit(profile.projects.length);
  return (
    <SectionShell id="projects" code="[03] // PROJECTS" title="Builds">
      <ul ref={more.listRef} id={more.listId} className="grid scroll-mt-20 gap-4 md:grid-cols-2">
        {profile.projects.map((p, i) => (
          <motion.li
            key={p.slug}
            className={cn(featureFirst && i === 0 && "md:col-span-2", more.hideOnPhone(i) && "max-md:hidden")}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
          >
            <Panel as="article" className="group flex h-full flex-col overflow-hidden p-6 transition-colors hover:border-accent/50 has-[:focus-visible]:border-accent">
              {/* sweep line on hover */}
              <span className="pointer-events-none absolute inset-x-0 top-0 h-px -translate-x-full bg-gradient-to-r from-transparent via-accent to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-muted">
                <span>prj-{String(i + 1).padStart(2, "0")}</span>
              </div>
              <HudImage src={p.image} alt={`${p.title} screenshot`} className={cn("-mx-6 mt-4 aspect-[16/10] border-y border-line", featureFirst && i === 0 && "md:aspect-[21/8]")} />
              <h3 className="mt-5 font-grotesk text-xl font-semibold tracking-tight transition-colors group-hover:text-accent">
                <button type="button" onClick={() => setOpen(i)} className="text-left after:absolute after:inset-0 after:z-[1] after:content-[''] focus-visible:outline-none">
                  {p.title}
                </button>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p.summary}</p>
              <div className="flex flex-wrap gap-1.5 pt-5">
                {p.stack.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </div>
              <ProjectCardActions
                project={p}
                className="pt-6 font-mono text-[11px] uppercase tracking-widest"
                view="text-accent"
                live="border border-line px-2.5 py-1 text-muted transition-colors hover:border-accent/60 hover:text-accent"
              />
            </Panel>
          </motion.li>
        ))}
      </ul>
      {more.enabled && (
        <div className="mt-8 flex justify-center md:hidden">
          <button type="button" onClick={more.toggle} aria-expanded={more.expanded} aria-controls={more.listId} className="hud-frame border border-line bg-surface/60 px-5 py-3 font-mono text-xs uppercase tracking-widest text-accent hover:border-accent/60">
            [ {more.expanded ? "−" : "+"} ] {more.label}
          </button>
        </div>
      )}
      {open !== null && <ProjectModal projects={profile.projects} startIndex={open} design="futuristic" onClose={() => setOpen(null)} />}
    </SectionShell>
  );
}
