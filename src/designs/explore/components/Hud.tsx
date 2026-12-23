import { useEffect, useRef } from "react";
import { List, Map } from "lucide-react";
import { profile } from "../../../data/profile";
import type { SectionId } from "../../../types/profile";
import { sectionLandmarks } from "../game/config";
import type { Controls } from "../game/controls";
import { cn } from "../../../utils/cn";
import { StyleDock } from "../../../components/StyleDock";

interface Props {
  controls: Controls;
  visited: Set<SectionId>;
  onFastTravel: () => void;
  onListView: () => void;
  showDriveHint: boolean;
  /** False on the start screen: tools stay usable, driving readouts are hidden. */
  playing: boolean;
  touch: boolean;
}

/** Speed readout updated straight from the game loop's numbers — no React re-render per frame. */
function Speedometer({ controls }: { controls: Controls }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let frame = 0;
    const tick = () => {
      // World units are roughly metres; 3.6× gives a playful km/h.
      if (el.current) el.current.textContent = String(Math.round(Math.abs(controls.speed) * 3.6));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [controls]);
  return (
    <div className="pointer-events-none rounded-2xl border-2 border-line bg-surface px-4 py-2 text-center backdrop-blur-md">
      <span ref={el} className="block font-display text-2xl font-bold tabular-nums leading-none">
        0
      </span>
      <span className="text-[10px] font-bold uppercase tracking-widest text-muted">km/h</span>
    </div>
  );
}

export function Hud({ controls, visited, onFastTravel, onListView, showDriveHint, playing, touch }: Props) {
  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-start justify-between gap-2 pt-[max(0.75rem,env(safe-area-inset-top))] pr-[max(0.75rem,env(safe-area-inset-right))] pl-[max(0.75rem,env(safe-area-inset-left))]">
        <div className="pointer-events-auto min-w-0 rounded-2xl border-2 border-line bg-surface px-3 py-2 backdrop-blur-md sm:px-4 sm:py-2.5">
          <p className="truncate font-display text-sm font-bold leading-tight sm:text-base">{profile.name}</p>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-[11px] font-semibold text-muted">
              <span className="hidden min-[360px]:inline">Explored </span>
              {visited.size}/{sectionLandmarks.length}
            </span>
            <span className="flex gap-1" aria-hidden>
              {sectionLandmarks.map((l) => (
                <span
                  key={l.id}
                  className={cn("size-2 rounded-full transition-all", !visited.has(l.id) && "opacity-25")}
                  style={{ background: l.color }}
                />
              ))}
            </span>
          </div>
        </div>
        <nav aria-label="Explore tools" className="pointer-events-auto flex shrink-0 gap-2">
          <button
            type="button"
            onClick={onFastTravel}
            aria-label="Fast travel"
            className="flex h-11 items-center gap-2 rounded-2xl border-2 border-line bg-surface px-3 font-display text-sm font-bold backdrop-blur-md hover:border-accent"
          >
            <Map className="size-4 text-accent" aria-hidden />
            <span className="hidden sm:inline">Fast travel</span>
          </button>
          <button
            type="button"
            onClick={onListView}
            aria-label="Show everything as a list"
            className="flex h-11 items-center gap-2 rounded-2xl border-2 border-line bg-surface px-3 font-display text-sm font-bold backdrop-blur-md hover:border-accent"
          >
            <List className="size-4 text-accent" aria-hidden />
            <span className="hidden sm:inline">List view</span>
          </button>
          <StyleDock compact />
        </nav>
      </header>

      {playing && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-10 hidden -translate-x-1/2 items-end gap-3 md:flex">
          {showDriveHint && !touch && (
            <p className="rounded-2xl border-2 border-line bg-surface px-4 py-2 text-sm text-muted backdrop-blur-md">
              <b className="text-fg">WASD</b> drive · <b className="text-fg">Shift</b> boost · drive into a glowing ring
            </p>
          )}
          <Speedometer controls={controls} />
        </div>
      )}
    </>
  );
}
