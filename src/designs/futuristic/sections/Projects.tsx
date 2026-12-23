import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { profile } from "../../../data/profile";
import { Chip, Panel } from "../components/Panel";
import { SectionShell } from "../components/SectionShell";

export function Projects() {
  return (
    <SectionShell id="projects" code="[03] // PROJECTS" title="Builds">
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {profile.projects.map((p, i) => (
          <motion.li
            key={p.slug}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
          >
            <Panel as="article" className="group flex h-full flex-col overflow-hidden p-6 transition-colors hover:border-accent/50">
              {/* sweep line on hover */}
              <span className="pointer-events-none absolute inset-x-0 top-0 h-px -translate-x-full bg-gradient-to-r from-transparent via-accent to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-muted">
                <span>prj-{String(i + 1).padStart(2, "0")}</span>
                <span className="flex gap-3">
                  {p.repoUrl && (
                    <a href={p.repoUrl} target="_blank" rel="noreferrer" className="hover:text-accent">
                      src ↗
                    </a>
                  )}
                  {p.liveUrl && (
                    <a href={p.liveUrl} target="_blank" rel="noreferrer" className="flex items-center hover:text-accent">
                      live <ArrowUpRight className="size-3" aria-hidden />
                    </a>
                  )}
                </span>
              </div>
              <h3 className="mt-4 font-grotesk text-xl font-semibold tracking-tight transition-colors group-hover:text-accent">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{p.summary}</p>
              <ul className="mt-4 space-y-1.5 text-sm">
                {p.highlights.map((h) => (
                  <li key={h} className="flex gap-2">
                    <span className="font-mono text-accent">+</span>
                    {h}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap gap-1.5 pt-6">
                {p.stack.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </div>
            </Panel>
          </motion.li>
        ))}
      </ul>
    </SectionShell>
  );
}
