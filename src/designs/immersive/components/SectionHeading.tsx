import { motion } from "motion/react";

export function SectionHeading({ id, eyebrow, title }: { id: string; eyebrow: string; title: string }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="mb-8 md:mb-12"
    >
      <p className="font-display text-sm font-medium uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
      <h2 id={`${id}-title`} className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-6xl">
        {title}
      </h2>
    </motion.header>
  );
}
