import { motion } from "motion/react";
import { Check, X } from "lucide-react";
import type { SectionId } from "../../../types/profile";
import { sectionLandmarks, type ZoneId } from "../game/config";

interface Props {
  visited: Set<SectionId>;
  onTravel: (zone: ZoneId) => void;
  onClose: () => void;
}

export function FastTravel({ visited, onTravel, onClose }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 grid place-items-center bg-bg/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        role="dialog"
        aria-label="Fast travel"
        initial={{ scale: 0.95, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        className="w-full max-w-sm rounded-3xl border-2 border-line bg-surface p-4 shadow-2xl"
      >
        <div className="mb-3 flex items-center justify-between px-1">
          <h2 className="font-display text-lg font-bold">Fast travel</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full bg-fg/10">
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <ul className="space-y-2">
          {sectionLandmarks.map((l, i) => (
            <li key={l.id}>
              <button
                type="button"
                autoFocus={i === 0}
                onClick={() => onTravel(l.id)}
                className="flex w-full items-center gap-3 rounded-2xl border-2 border-line p-3 text-left transition-colors hover:border-accent"
              >
                <span className="size-4 shrink-0 rounded-full" style={{ background: l.color }} aria-hidden />
                <span className="flex-1">
                  <span className="block font-display font-bold">{l.title}</span>
                  <span className="block text-xs text-muted">{l.subtitle}</span>
                </span>
                {visited.has(l.id) && <Check className="size-4 text-accent-2" aria-label="visited" />}
              </button>
            </li>
          ))}
        </ul>
      </motion.div>
    </motion.div>
  );
}
