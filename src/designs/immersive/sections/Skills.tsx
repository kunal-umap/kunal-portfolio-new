import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { profile } from "../../../data/profile";
import { cn } from "../../../utils/cn";
import { SectionHeading } from "../components/SectionHeading";
import { SkillSphere } from "../components/SkillSphere";

export function Skills() {
  const [group, setGroup] = useState<string | null>(null);
  const flat = useMemo(() => profile.skills.flatMap((g) => g.items.map((label) => ({ label, group: g.name }))), []);
  const selected = profile.skills.find((g) => g.name === group);

  return (
    <section id="skills" aria-labelledby="skills-title" className="py-16 md:py-32">
      <SectionHeading id="skills" eyebrow="Skills" title="The toolbox." />

      <div className="grid items-center gap-6 lg:grid-cols-[20rem_1fr] lg:gap-10">
        <motion.div className="order-2 lg:order-1" initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <p className="mb-4 text-sm text-muted">Pick a category to light it up — or drag the sphere.</p>
          <ul className="flex flex-wrap gap-2 lg:flex-col">
            {profile.skills.map((g) => (
              <li key={g.name}>
                <button
                  type="button"
                  aria-pressed={group === g.name}
                  onClick={() => setGroup((cur) => (cur === g.name ? null : g.name))}
                  className={cn(
                    "flex w-full items-center justify-between gap-6 rounded-2xl px-4 py-3 text-left font-display transition-all",
                    group === g.name ? "bg-gradient-to-r from-accent to-accent-2 text-white shadow-lg shadow-accent/25" : "glass hover:translate-x-1",
                  )}
                >
                  <span>{g.name}</span>
                  <span className={cn("text-xs", group === g.name ? "text-white/80" : "text-muted")}>{g.items.length}</span>
                </button>
              </li>
            ))}
          </ul>
          <p aria-live="polite" className="mt-5 min-h-[3rem] text-sm text-muted">
            {selected ? selected.items.join(" · ") : ""}
          </p>
        </motion.div>

        <motion.div className="order-1 lg:order-2" initial={{ opacity: 0, scale: 0.85 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
          <SkillSphere skills={flat} highlight={group} />
        </motion.div>
      </div>

      {/* Full list for assistive tech; the sphere is decorative. */}
      <dl className="sr-only">
        {profile.skills.map((g) => (
          <div key={g.name}>
            <dt>{g.name}</dt>
            <dd>{g.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
