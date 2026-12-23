import { useEffect, useMemo, useRef } from "react";
import { cn } from "../../../utils/cn";
import { useReducedMotion } from "../../../hooks/useReducedMotion";

interface Props {
  skills: { label: string; group: string }[];
  highlight: string | null;
}

/**
 * A rotating cloud of skill tags on a sphere. Drag (or swipe) to spin it.
 * Positions are written straight to the DOM each frame — no React re-renders.
 */
export function SkillSphere({ skills, highlight }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLSpanElement | null)[]>([]);
  const reduced = useReducedMotion();

  // Evenly spaced points on a unit sphere (Fibonacci lattice).
  const points = useMemo(() => {
    const n = skills.length;
    const golden = Math.PI * (3 - Math.sqrt(5));
    return skills.map((_, i) => {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = golden * i;
      return { x: Math.cos(theta) * r, y, z: Math.sin(theta) * r };
    });
  }, [skills]);

  useEffect(() => {
    const el = container.current;
    if (!el) return;

    let rotX = 0.3;
    let rotY = 0;
    let velX = reduced ? 0 : 0.0015;
    let velY = reduced ? 0 : 0.004;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let frame = 0;

    const render = () => {
      const radius = el.clientWidth * 0.38;
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);

      points.forEach((p, i) => {
        const node = items.current[i];
        if (!node) return;
        // Rotate around Y, then X.
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;
        const depth = (z2 + 1) / 2; // 0 (back) .. 1 (front)
        node.style.transform = `translate(-50%, -50%) translate3d(${x1 * radius}px, ${y2 * radius}px, 0) scale(${0.65 + depth * 0.55})`;
        node.style.opacity = String(0.25 + depth * 0.75);
        node.style.zIndex = String(Math.round(depth * 100));
      });
    };

    const tick = () => {
      if (!dragging) {
        rotX += velX;
        rotY += velY;
        // Ease back toward a gentle idle spin after a fling.
        const idleY = reduced ? 0 : 0.004;
        velX += ((reduced ? 0 : 0.0015) - velX) * 0.02;
        velY += (idleY - velY) * 0.02;
      }
      render();
      frame = requestAnimationFrame(tick);
    };

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      el.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.005;
      velX = -dy * 0.005;
      rotY += velY;
      rotX += velX;
    };
    const onUp = () => {
      dragging = false;
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    if (reduced) render();
    else frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, [points, reduced]);

  return (
    <div
      ref={container}
      aria-hidden
      className="relative mx-auto aspect-square w-full max-w-[30rem] cursor-grab touch-pan-y select-none active:cursor-grabbing"
    >
      <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_18%,transparent),transparent_70%)]" />
      {skills.map((s, i) => {
        const dim = highlight !== null && s.group !== highlight;
        return (
          <span
            key={s.label}
            ref={(el) => {
              items.current[i] = el;
            }}
            className={cn(
              "absolute left-1/2 top-1/2 whitespace-nowrap rounded-full px-3 py-1 font-display text-sm transition-[color,background-color,filter] duration-300",
              highlight !== null && !dim ? "bg-gradient-to-r from-accent to-accent-2 font-medium text-white" : "glass text-fg",
              dim && "blur-[1.5px] grayscale",
            )}
          >
            {s.label}
          </span>
        );
      })}
    </div>
  );
}
