import { useEffect } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { profile } from "../../../data/profile";
import { sectionLandmarks } from "../game/config";
import { zoneContent } from "../sections";

/** All content on one scrollable page — for visitors who'd rather read than drive. */
export function ListView({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      aria-label="All sections"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed inset-0 z-[70] overflow-y-auto overscroll-contain bg-bg"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-bg/90 px-5 py-3 backdrop-blur">
        <div className="flex min-w-0 items-center gap-3">
          <img src={profile.photo} alt="" className="size-10 shrink-0 rounded-full border-2 border-accent bg-accent/20 object-cover" />
          <div className="min-w-0">
          <p className="font-display text-lg font-bold leading-tight">{profile.name}</p>
          <p className="truncate text-xs text-muted">{profile.role} · {profile.location}</p>
          </div>
        </div>
        <button type="button" onClick={onClose} className="flex items-center gap-2 rounded-full bg-fg/10 px-4 py-2 text-sm font-semibold">
          <X className="size-4" aria-hidden /> Back to the planet
        </button>
      </div>
      <div className="mx-auto max-w-2xl space-y-10 px-5 py-8">
        {sectionLandmarks.map((l) => {
          const Content = zoneContent[l.id];
          return (
            <section key={l.id} aria-labelledby={`list-${l.id}`}>
              <h2 id={`list-${l.id}`} className="mb-4 flex items-center gap-2 font-display text-2xl font-bold">
                <span className="size-3 rounded-full" style={{ background: l.color }} aria-hidden />
                {l.subtitle}
              </h2>
              <Content />
            </section>
          );
        })}
      </div>
    </motion.div>
  );
}
