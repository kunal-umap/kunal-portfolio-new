import type { ReactNode } from "react";
import { motion } from "motion/react";
import type { SectionId } from "../../../types/profile";

interface Props {
  id: SectionId;
  code: string;
  title: string;
  children: ReactNode;
}

export function SectionShell({ id, code, title, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="py-20 md:py-28">
      <motion.header
        initial={{ opacity: 0, x: -12 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.4 }}
        className="mb-10 flex items-end gap-4"
      >
        <div>
          <p className="font-mono text-xs tracking-widest text-accent">{code}</p>
          <h2 id={`${id}-title`} className="mt-2 font-grotesk text-3xl font-semibold tracking-tight md:text-4xl">
            {title}
          </h2>
        </div>
        <div className="mb-2 h-px flex-1 bg-gradient-to-r from-line to-transparent" />
      </motion.header>
      {children}
    </section>
  );
}
