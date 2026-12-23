import { useEffect, useRef, useState } from "react";
import { animate, useInView } from "motion/react";

/** Animates the numeric part of strings like "300K+", "<100ms", "40%". */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const match = value.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
  const [display, setDisplay] = useState(match ? `${match[1]}0${match[3]}` : value);

  useEffect(() => {
    if (!inView || !match) return;
    const [, prefix, num, suffix] = match;
    const target = Number(num);
    const controls = animate(0, target, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(`${prefix}${Math.round(v)}${suffix}`),
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <span ref={ref} aria-label={value}>
      <span aria-hidden>{display}</span>
    </span>
  );
}
