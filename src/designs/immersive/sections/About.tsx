import { motion } from "motion/react";
import { GraduationCap } from "lucide-react";
import { profile } from "../../../data/profile";
import { CountUp } from "../components/CountUp";
import { SectionHeading } from "../components/SectionHeading";
import { TiltCard } from "../components/TiltCard";

export function About() {
  const { education } = profile;
  return (
    <section id="about" aria-labelledby="about-title" className="py-16 md:py-32">
      <SectionHeading id="about" eyebrow="About" title="Correctness first, then speed." />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7 }}
          className="glass space-y-5 rounded-3xl p-7 text-lg leading-relaxed md:p-10"
        >
          {profile.about.map((p, i) => (
            <p key={i} className={i === 0 ? "text-fg" : "text-muted"}>
              {p}
            </p>
          ))}
        </motion.div>

        <div className="grid grid-cols-2 gap-4">
          {profile.stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
            >
              <TiltCard className="h-full p-5 md:p-6">
                <p className="text-gradient font-display text-3xl font-semibold md:text-4xl">
                  <CountUp value={s.value} />
                </p>
                <p className="mt-2 text-sm text-muted">{s.label}</p>
              </TiltCard>
            </motion.div>
          ))}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="glass col-span-2 flex items-start gap-4 rounded-3xl p-5 md:p-6"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-accent/15 text-accent">
              <GraduationCap className="size-5" aria-hidden />
            </span>
            <div className="text-sm">
              <p className="font-display font-medium text-fg">{education.degree}</p>
              <p className="text-muted">{education.school}</p>
              <p className="mt-1 text-muted">
                {education.period} · {education.grade}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
