import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { profile } from "../../../data/profile";
import { SectionHeading } from "../components/SectionHeading";
import { TiltCard } from "../components/TiltCard";

const gradients = [
  "from-violet-500/40 via-fuchsia-500/20 to-transparent",
  "from-sky-400/40 via-violet-500/20 to-transparent",
  "from-pink-500/40 via-amber-400/20 to-transparent",
];

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="py-16 md:py-32">
      <SectionHeading id="projects" eyebrow="Projects" title="Things I've built." />

      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {profile.projects.map((p, i) => (
          <motion.li
            key={p.slug}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ delay: i * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <TiltCard className="flex h-full flex-col">
              <div className={`h-28 bg-gradient-to-br ${gradients[i % gradients.length]}`}>
                <span className="block p-6 font-display text-5xl font-semibold text-fg/15">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-display text-xl font-semibold">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{p.summary}</p>
                <ul className="mt-4 space-y-2 text-sm">
                  {p.highlights.map((h) => (
                    <li key={h} className="flex gap-2">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
                      {h}
                    </li>
                  ))}
                </ul>
                <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Stack">
                  {p.stack.map((s) => (
                    <li key={s} className="rounded-full bg-fg/5 px-2.5 py-1 text-xs text-muted">
                      {s}
                    </li>
                  ))}
                </ul>
                {(p.liveUrl || p.repoUrl) && (
                  <div className="mt-auto flex gap-4 pt-6 text-sm font-medium">
                    {p.liveUrl && (
                      <a href={p.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
                        Visit <ArrowUpRight className="size-4" aria-hidden />
                      </a>
                    )}
                    {p.repoUrl && (
                      <a href={p.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted hover:text-fg">
                        Source <ArrowUpRight className="size-4" aria-hidden />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </TiltCard>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
