import { useEffect, useRef } from "react";

/** Grid, ambient glow, a slow scanline and a soft spotlight that follows the pointer. */
export function HudBackground() {
  const spot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      spot.current?.style.setProperty("--x", `${e.clientX}px`);
      spot.current?.style.setProperty("--y", `${e.clientY}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div className="hud-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]" />
      <div className="absolute -left-40 -top-40 size-[38rem] rounded-full bg-accent/10 blur-3xl" />
      <div className="absolute -bottom-52 -right-40 size-[34rem] rounded-full bg-accent-2/10 blur-3xl" />
      <div
        ref={spot}
        className="absolute inset-0 [background:radial-gradient(420px_circle_at_var(--x,50%)_var(--y,30%),color-mix(in_srgb,var(--accent)_9%,transparent),transparent_70%)]"
      />
      <div className="scanline absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-transparent via-accent/[0.05] to-transparent" />
    </div>
  );
}
