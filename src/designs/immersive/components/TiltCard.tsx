import type { PointerEvent, ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { cn } from "../../../utils/cn";

/** Card that tilts toward the pointer, with a soft highlight following it. */
export function TiltCard({ children, className, innerClassName, max = 8 }: { children: ReactNode; className?: string; innerClassName?: string; max?: number }) {
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(y, [0, 1], [max, -max]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(x, [0, 1], [-max, max]), { stiffness: 200, damping: 20 });
  const glowX = useTransform(x, (v) => `${v * 100}%`);
  const glowY = useTransform(y, (v) => `${v * 100}%`);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width);
    y.set((e.clientY - rect.top) / rect.height);
  };
  const onLeave = () => {
    x.set(0.5);
    y.set(0.5);
  };

  return (
    <motion.div
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ rotateX, rotateY, transformPerspective: 900, "--gx": glowX, "--gy": glowY } as never}
      className={cn("glass group relative overflow-hidden rounded-3xl", className)}
    >
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 [background:radial-gradient(400px_circle_at_var(--gx)_var(--gy),color-mix(in_srgb,var(--accent)_18%,transparent),transparent_60%)] group-hover:opacity-100" />
      <div className={cn("relative", innerClassName)}>{children}</div>
    </motion.div>
  );
}
