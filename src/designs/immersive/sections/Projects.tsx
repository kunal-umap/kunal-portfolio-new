import { useState } from "react";
import { motion } from "motion/react";
import { ProjectCardActions } from "../../../components/ProjectCardActions";
import { usePhoneLimit } from "../../../hooks/usePhoneLimit";
import { ProjectModal } from "../../../components/project-modal/ProjectModal";
import { profile } from "../../../data/profile";
import { cn } from "../../../utils/cn";
import { SectionHeading } from "../components/SectionHeading";
import { TiltCard } from "../components/TiltCard";

const gradients = [
  "from-violet-500/40 via-fuchsia-500/20 to-transparent",
  "from-sky-400/40 via-violet-500/20 to-transparent",
  "from-pink-500/40 via-amber-400/20 to-transparent",
];

// Two per row. With an odd number of projects the first spans the full row (wider, shorter image) so the
// rest pair up and no card is left on its own — the same rule as the Minimal design.
const featureFirst = profile.projects.length % 2 === 1;

export function Projects() {
  const [open, setOpen] = useState<number | null>(null);
  const more = usePhoneLimit(profile.projects.length);
  return (
    <section id="projects" aria-labelledby="projects-title" className="py-16 md:py-32">
      <SectionHeading id="projects" eyebrow="Projects" title="Things I've built." />

      <ul ref={more.listRef} id={more.listId} className="grid scroll-mt-24 gap-6 md:grid-cols-2">
        {profile.projects.map((p, i) => (
          <motion.li
            key={p.slug}
            className={cn(featureFirst && i === 0 && "md:col-span-2", more.hideOnPhone(i) && "max-md:hidden")}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ delay: i * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <TiltCard className="flex h-full flex-col has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent" innerClassName="flex flex-1 flex-col">
              <div className={cn("relative aspect-[16/10] overflow-hidden", featureFirst && i === 0 && "md:aspect-[21/8]")}>
                <img
                  src={p.image}
                  alt={`${p.title} screenshot`}
                  loading="lazy"
                  width={1600}
                  height={1000}
                  className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                {/* Colour wash that fades into the card, so the image belongs to the glass */}
                <div className={`absolute inset-0 bg-gradient-to-br mix-blend-soft-light ${gradients[i % gradients.length]}`} aria-hidden />
                {/* Fade into the card. On the wide first card in light mode it's kept to a thin strip — half a dark
                    screenshot fading to near-white reads as glare. Dark mode and the other cards are unchanged. */}
                <div
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[var(--surface)] to-transparent",
                    featureFirst && i === 0 && "md:h-[14%] md:dark:h-1/2",
                  )}
                  aria-hidden
                />
                <span className="glass absolute left-4 top-4 rounded-full px-3 py-1 font-display text-xs font-semibold">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div className="flex flex-1 flex-col px-6 pb-6 pt-2">
                <h3 className="font-display text-xl font-semibold">
                  <button type="button" onClick={() => setOpen(i)} className="text-left after:absolute after:inset-0 after:z-[1] after:content-[''] focus-visible:outline-none">
                    {p.title}
                  </button>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.summary}</p>
                <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Stack">
                  {p.stack.map((s) => (
                    <li key={s} className="rounded-full bg-fg/5 px-2.5 py-1 text-xs text-muted">
                      {s}
                    </li>
                  ))}
                </ul>
                <ProjectCardActions
                  project={p}
                  className="pt-6 text-sm font-medium"
                  view="text-accent"
                  live="glass rounded-full px-3 py-1 text-xs transition hover:scale-105"
                />
              </div>
            </TiltCard>
          </motion.li>
        ))}
      </ul>
      {more.enabled && (
        <div className="mt-8 flex justify-center md:hidden">
          <button type="button" onClick={more.toggle} aria-expanded={more.expanded} aria-controls={more.listId} className="glass rounded-full px-6 py-3 font-display text-sm font-medium transition hover:scale-[1.03]">
            {more.label}
          </button>
        </div>
      )}
      {open !== null && <ProjectModal projects={profile.projects} startIndex={open} design="immersive" onClose={() => setOpen(null)} />}
    </section>
  );
}
