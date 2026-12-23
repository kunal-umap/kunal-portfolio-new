import { motion } from "motion/react";
import { profile } from "../../../data/profile";
import { Panel } from "../components/Panel";
import { SectionShell } from "../components/SectionShell";

export function About() {
  const { education } = profile;
  return (
    <SectionShell id="about" code="[01] // ABOUT" title="Operator profile">
      <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
        <Panel>
          <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
            <span className="size-2.5 rounded-full bg-accent-2/70" />
            <span className="size-2.5 rounded-full bg-amber-400/70" />
            <span className="size-2.5 rounded-full bg-accent/70" />
            <span className="ml-3 font-mono text-[11px] text-muted">~/kunal — about.md</span>
          </div>
          <div className="space-y-4 p-5 font-mono text-sm leading-relaxed md:p-7">
            <p className="text-accent">$ cat about.md</p>
            {profile.about.map((p, i) => (
              <p key={i} className="text-fg/85">
                {p}
              </p>
            ))}
            <p className="pt-2 text-accent">$ cat education.json</p>
            {/* Looks like JSON, but wraps on narrow screens instead of scrolling sideways. */}
            <div className="text-[13px] text-muted">
              <p>{"{"}</p>
              {Object.entries({ degree: education.degree, school: education.school, period: education.period, grade: education.grade }).map(
                ([key, value], i, all) => (
                  <p key={key} className="break-words pl-4">
                    <span className="text-accent-2">"{key}"</span>: <span className="text-fg/80">"{value}"</span>
                    {i < all.length - 1 && ","}
                  </p>
                ),
              )}
              <p>{"}"}</p>
            </div>
            <p className="caret text-accent">$</p>
          </div>
        </Panel>
      </motion.div>
    </SectionShell>
  );
}
