import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MousePointerClick } from "lucide-react";
import { ORB_MOOD_EVENT } from "../scene/moods";

/** Teaches the orb interaction once, then shows the current mood name after each click. */
export function OrbHint() {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    const show = window.setTimeout(() => setText("Click the orb"), 2600);
    let hide: number | undefined;
    const onMood = (e: Event) => {
      setText(`Mood: ${(e as CustomEvent<string>).detail}`);
      window.clearTimeout(hide);
      hide = window.setTimeout(() => setText(null), 1800);
    };
    window.addEventListener(ORB_MOOD_EVENT, onMood);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
      window.removeEventListener(ORB_MOOD_EVENT, onMood);
    };
  }, []);

  return (
    <div aria-live="polite" className="pointer-events-none absolute bottom-24 right-0 hidden md:block lg:right-[12%]">
      <AnimatePresence mode="wait">
        {text && (
          <motion.p
            key={text}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="glass flex items-center gap-2 rounded-full px-4 py-2 text-sm text-muted"
          >
            <MousePointerClick className="size-4 text-accent" aria-hidden />
            {text}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
