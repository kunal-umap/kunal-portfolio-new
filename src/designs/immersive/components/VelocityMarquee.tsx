import { useRef } from "react";
import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { useReducedMotion } from "../../../hooks/useReducedMotion";

/**
 * A band of huge outlined words that drifts sideways. Scrolling speeds it up, and
 * scrolling back up reverses it — the page feels like it has momentum.
 */
export function VelocityMarquee({ words, baseSpeed = 2 }: { words: string[]; baseSpeed?: number }) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(velocity, [-1500, 0, 1500], [-5, 0, 5], { clamp: false });
  const direction = useRef(1);
  // Two identical halves: wrapping at -50% makes the loop seamless.
  const wrapped = useTransform(x, (v) => `${((v % 50) - 50) % 50}%`);

  useAnimationFrame((_, delta) => {
    if (reduced) return;
    const b = boost.get();
    if (b < 0) direction.current = -1;
    else if (b > 0) direction.current = 1;
    x.set(x.get() - direction.current * baseSpeed * (delta / 1000) * (1 + Math.abs(b)));
  });

  const line = words.join(" ✦ ") + " ✦ ";

  return (
    <div className="relative -mx-5 select-none overflow-hidden py-6 sm:-mx-8 md:py-10" aria-hidden>
      <motion.div style={{ x: wrapped }} className="flex w-max whitespace-nowrap">
        {[0, 1].map((i) => (
          <span
            key={i}
            className="pr-8 font-display text-6xl font-semibold uppercase tracking-tight text-transparent [-webkit-text-stroke:1px_var(--muted)] md:text-8xl"
          >
            {line}
            {line}
          </span>
        ))}
      </motion.div>
    </div>
  );
}
