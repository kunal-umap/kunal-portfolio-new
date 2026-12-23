import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useReducedMotion } from "../../../hooks/useReducedMotion";

/**
 * A soft ring that trails the mouse and swells over anything clickable.
 * The native cursor stays visible — this decorates it, it doesn't replace it.
 * Mouse-only: never rendered on touch screens or with reduced motion.
 */
export function CursorFollower() {
  const reduced = useReducedMotion();
  const [enabled] = useState(() => window.matchMedia("(pointer: fine)").matches);
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);
  const x = useSpring(useMotionValue(-100), { stiffness: 500, damping: 40, mass: 0.4 });
  const y = useSpring(useMotionValue(-100), { stiffness: 500, damping: 40, mass: 0.4 });

  useEffect(() => {
    if (!enabled || reduced) return;
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      const t = e.target as Element | null;
      setActive(!!t?.closest("a, button, [role=button], input, textarea, label"));
    };
    const onLeave = () => setVisible(false);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled, reduced, x, y]);

  if (!enabled || reduced) return null;

  return (
    <motion.div
      aria-hidden
      style={{ x, y }}
      className="pointer-events-none fixed left-0 top-0 z-[90]"
    >
      <motion.div
        animate={{ scale: active ? 1.8 : 1, opacity: visible ? 1 : 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="size-8 -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/70 bg-accent/5 backdrop-blur-[1px]"
      />
    </motion.div>
  );
}
