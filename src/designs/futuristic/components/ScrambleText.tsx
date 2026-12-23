import { useEffect, useState } from "react";
import { useReducedMotion } from "../../../hooks/useReducedMotion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+<>/\\";

/** Text that "decodes" left to right from random glyphs. Screen readers get the final text. */
export function ScrambleText({ text, duration = 900, delay = 0, className }: { text: string; duration?: number; delay?: number; className?: string }) {
  const reduced = useReducedMotion();
  const [output, setOutput] = useState(reduced ? text : "");

  useEffect(() => {
    if (reduced) {
      setOutput(text);
      return;
    }
    let frame = 0;
    let start: number | null = null;
    const tick = (now: number) => {
      start ??= now + delay;
      const progress = Math.min(1, Math.max(0, (now - start) / duration));
      const revealed = Math.floor(progress * text.length);
      setOutput(
        text
          .split("")
          .map((ch, i) => (i < revealed || ch === " " ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join(""),
      );
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, duration, delay, reduced]);

  return (
    <span className={className}>
      <span aria-hidden>{output}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
