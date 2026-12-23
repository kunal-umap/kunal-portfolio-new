import { motion } from "motion/react";
import { ArrowRight, Command } from "lucide-react";
import { profile } from "../../../data/profile";
import { ScrambleText } from "../components/ScrambleText";
import { Panel } from "../components/Panel";

export function Hero({ onOpenPalette }: { onOpenPalette: () => void }) {
  return (
    <section id="top" className="flex min-h-[calc(100dvh-3.5rem)] flex-col justify-center py-16 lg:min-h-dvh">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.25em] text-muted"
      >
        <span className="text-accent">sys://identity</span>
        <span className="h-px w-16 bg-line" />
        <span className="flex items-center gap-2">
          <span className="size-1.5 animate-pulse rounded-full bg-accent" /> online
        </span>
      </motion.div>

      <h1 className="mt-6 font-grotesk text-[clamp(3rem,10vw,8.5rem)] font-bold uppercase leading-[0.9] tracking-tighter">
        <ScrambleText text={profile.name.split(" ")[0]} />
        <br />
        <ScrambleText text={profile.name.split(" ").slice(1).join(" ")} delay={250} className="text-transparent [-webkit-text-stroke:1px_var(--fg)]" />
      </h1>

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="caret mt-8 font-mono text-sm text-accent md:text-base"
      >
        &gt; {profile.role} — Java · Spring Boot · Event-driven microservices
      </motion.p>

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.05 }}
        className="mt-5 max-w-2xl text-base leading-relaxed text-muted md:text-lg"
      >
        {profile.intro}
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
        className="mt-10 flex flex-wrap gap-3 font-mono text-xs uppercase tracking-widest"
      >
        <a href="#contact" className="group flex items-center gap-2 bg-accent px-5 py-3 font-semibold text-on-accent transition-shadow hover:shadow-[0_0_30px_-4px_var(--accent)]">
          Open a channel <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </a>
        <button type="button" onClick={onOpenPalette} className="hud-frame flex items-center gap-2 border border-line px-5 py-3 text-fg transition-colors hover:border-accent/60">
          <Command className="size-4 text-accent" aria-hidden /> Explore
        </button>
      </motion.div>

      <motion.dl
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 1.35 } } }}
        className="mt-16 grid grid-cols-2 gap-3 md:grid-cols-4"
      >
        {profile.stats.map((s) => (
          <motion.div key={s.label} variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}>
            <Panel className="p-4">
              <dt className="font-mono text-[10px] uppercase tracking-widest text-muted">{s.label}</dt>
              <dd className="mt-2 font-grotesk text-3xl font-semibold text-accent">{s.value}</dd>
            </Panel>
          </motion.div>
        ))}
      </motion.dl>
    </section>
  );
}
