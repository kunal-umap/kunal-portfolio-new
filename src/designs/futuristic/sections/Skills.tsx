import { motion } from "motion/react";
import { profile } from "../../../data/profile";
import { Panel } from "../components/Panel";
import { SectionShell } from "../components/SectionShell";

export function Skills() {
  return (
    <SectionShell id="skills" code="[04] // SKILLS" title="Loaded modules">
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {profile.skills.map((g, i) => (
          <motion.li
            key={g.name}
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
          >
            <Panel className="h-full p-5">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-widest">
                <span className="text-accent">mod.{g.name.toLowerCase().replace(/[^a-z]+/g, "_")}</span>
                <span className="text-muted">[{String(g.items.length).padStart(2, "0")}]</span>
              </div>
              <ul className="mt-4 flex flex-wrap gap-2">
                {g.items.map((s) => (
                  <li key={s} className="bg-fg/[0.04] px-2.5 py-1 text-sm transition-colors hover:bg-accent/15 hover:text-accent">
                    {s}
                  </li>
                ))}
              </ul>
            </Panel>
          </motion.li>
        ))}
      </ul>
    </SectionShell>
  );
}
