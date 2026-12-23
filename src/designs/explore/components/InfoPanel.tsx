import { useEffect } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { landmarks, type ZoneId } from "../game/config";
import { zoneContent } from "../sections";

/** Slides in from the right on desktop, up from the bottom on phones. */
export function InfoPanel({ zone, onClose }: { zone: ZoneId; onClose: () => void }) {
  const meta = landmarks.find((l) => l.id === zone)!;
  const Content = zoneContent[zone];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.aside
      key={zone}
      role="dialog"
      aria-label={meta.subtitle}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40 }}
      transition={{ type: "spring", stiffness: 320, damping: 30 }}
      className="fixed inset-x-2 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-30 flex max-h-[62dvh] flex-col overflow-hidden rounded-3xl border-2 border-line bg-surface text-fg shadow-2xl backdrop-blur-xl md:inset-x-auto md:bottom-auto md:right-4 md:top-20 md:max-h-[calc(100dvh-6rem)] md:w-[26rem]"
    >
      <header className="flex items-center gap-3 border-b border-line p-4">
        <span className="size-3 shrink-0 rounded-full" style={{ background: meta.color, boxShadow: `0 0 12px ${meta.color}` }} aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted">{meta.title}</p>
          <h2 className="font-display text-xl font-bold leading-tight">{meta.subtitle}</h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Close panel" className="grid size-9 place-items-center rounded-full bg-fg/10 hover:bg-fg/15">
          <X className="size-4" aria-hidden />
        </button>
      </header>
      <div className="overflow-y-auto overscroll-contain p-4 text-[0.95rem] leading-relaxed">
        <Content />
      </div>
    </motion.aside>
  );
}
