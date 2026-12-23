import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { profile } from "../../../data/profile";
import { RoleCard } from "../components/RoleCard";
import { SectionHeading } from "../components/SectionHeading";

export function Experience() {
  const track = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start 75%", "end 55%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section id="experience" aria-labelledby="experience-title" className="py-16 md:py-32">
      <SectionHeading id="experience" eyebrow="Experience" title="Where I've shipped." />

      <ol ref={track} className="relative space-y-10 pl-10 md:pl-16">
        {/* Track + scroll-linked glowing fill */}
        <span className="absolute bottom-0 left-3 top-0 w-px bg-line md:left-6" aria-hidden />
        <motion.span
          style={{ scaleY: fill }}
          className="absolute bottom-0 left-3 top-0 w-px origin-top bg-gradient-to-b from-accent via-accent-2 to-accent shadow-[0_0_12px_1px_var(--accent)] md:left-6"
          aria-hidden
        />

        {profile.experience.map((role, i) => (
          <motion.li
            key={role.company}
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            {/* Centred on the track: track x minus list padding minus half the dot. */}
            <span
              className="absolute -left-10 top-7 grid size-6 place-items-center rounded-full border border-accent/50 bg-bg md:-left-[3.25rem]"
              aria-hidden
            >
              <span className="size-2 rounded-full bg-gradient-to-br from-accent to-accent-2" />
            </span>

            <RoleCard role={role} />
            {i < profile.experience.length - 1 && <span className="sr-only">, then</span>}
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
