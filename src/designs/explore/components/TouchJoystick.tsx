import { useRef, useState, type PointerEvent } from "react";
import type { Controls } from "../game/controls";

const RADIUS = 52;

/** Thumb-stick for touch screens: up/down = throttle, left/right = steer. */
export function TouchJoystick({ controls }: { controls: Controls }) {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const update = (e: PointerEvent<HTMLDivElement>) => {
    const r = base.current!.getBoundingClientRect();
    let x = e.clientX - (r.left + r.width / 2);
    let y = e.clientY - (r.top + r.height / 2);
    const len = Math.hypot(x, y);
    if (len > RADIUS) {
      x = (x / len) * RADIUS;
      y = (y / len) * RADIUS;
    }
    setKnob({ x, y });
    // Small dead-zone so a resting thumb doesn't creep.
    const dz = (v: number) => (Math.abs(v) < 0.15 ? 0 : v);
    controls.throttle = dz(-y / RADIUS);
    controls.steer = dz(-x / RADIUS);
    controls.boost = len > RADIUS * 0.95 && -y > RADIUS * 0.8;
  };
  const release = () => {
    setKnob({ x: 0, y: 0 });
    controls.throttle = 0;
    controls.steer = 0;
    controls.boost = false;
  };

  return (
    <div
      ref={base}
      role="application"
      aria-label="Driving joystick"
      className="fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] left-[calc(1.5rem+env(safe-area-inset-left))] z-20 grid size-36 touch-none select-none place-items-center rounded-full border-2 border-line bg-surface/70 backdrop-blur-md"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        update(e);
      }}
      onPointerMove={(e) => e.buttons && update(e)}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <span className="absolute top-2 text-[10px] font-bold uppercase tracking-widest text-muted">Go</span>
      <span
        className="size-16 rounded-full bg-accent shadow-[0_4px_0_0_rgb(0_0_0/0.25)]"
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
      />
    </div>
  );
}
