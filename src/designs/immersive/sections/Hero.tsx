import { motion } from "motion/react";
import { ArrowRight, Mouse } from "lucide-react";
import { profile } from "../../../data/profile";
import { HeroPortraitInline } from "../components/HeroPortrait";
import { Magnetic } from "../components/Magnetic";
import { OrbHint } from "../components/OrbHint";

const ease = [0.22, 1, 0.36, 1] as const;

function SplitReveal({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <span aria-label={text} className="inline-block">
      {text.split("").map((ch, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            transition={{ delay: delay + i * 0.035, duration: 0.8, ease }}
          >
            {ch === " " ? " " : ch}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export function Hero() {
  return (
    <section id="top" className="relative flex min-h-dvh flex-col justify-center pb-20 pt-28">
      <HeroPortraitInline />
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="glass inline-flex w-fit items-center gap-2 rounded-full px-4 py-1.5 text-sm text-muted"
      >
        <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_10px_2px] shadow-emerald-400/60" />
        {profile.availability}
      </motion.p>

      <h1 className="mt-8 font-display text-[clamp(3.2rem,11vw,9rem)] font-semibold leading-[0.95] tracking-tight">
        <span className="block">
          <SplitReveal text={profile.name.split(" ")[0]} delay={0.35} />
        </span>
        <span className="text-gradient block">
          <SplitReveal text={profile.name.split(" ").slice(1).join(" ")} delay={0.55} />
        </span>
      </h1>

      <motion.p
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.7, ease }}
        className="mt-8 max-w-xl text-lg leading-relaxed text-muted md:text-xl"
      >
        {profile.headline}
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.15, duration: 0.7, ease }}
        className="mt-10 flex flex-wrap gap-3 font-display"
      >
        <Magnetic>
          <a
            href="#contact"
            className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-2 px-6 py-3.5 font-medium text-white shadow-lg shadow-accent/30 transition-transform hover:scale-[1.03]"
          >
            Say hello <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </a>
        </Magnetic>
        <Magnetic>
          <a href="#about" className="glass inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-medium transition-transform hover:scale-[1.03]">
            Explore my work
          </a>
        </Magnetic>
      </motion.div>

      <OrbHint />

      <motion.a
        href="#about"
        aria-label="Scroll to about"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 8, 0] }}
        transition={{ opacity: { delay: 1.6 }, y: { repeat: Infinity, duration: 2, ease: "easeInOut" } }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 text-muted sm:block"
      >
        <Mouse className="size-6" aria-hidden />
      </motion.a>
    </section>
  );
}
