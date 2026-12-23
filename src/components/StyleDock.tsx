import { useEffect, useId, useRef, useState } from "react";
import { Check, Moon, Palette, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { designs, type DesignId } from "../config/designs";
import { cn } from "../utils/cn";
import { storage } from "../utils/storage";
import { useHideOnScroll } from "../hooks/useHideOnScroll";

const HINT_KEY = "pf-dock-hint-seen";

/** Per-design skin so the dock feels native in each look. */
const skin: Record<DesignId, { shell: string; item: string; font: string }> = {
  minimal: {
    shell: "rounded-2xl bg-bg/95 border border-line shadow-lg shadow-black/5 backdrop-blur",
    item: "rounded-xl",
    font: "font-sans",
  },
  futuristic: {
    shell: "rounded-none bg-surface/95 border border-accent/40 shadow-[0_0_30px_-8px_var(--accent)] backdrop-blur",
    item: "rounded-none",
    font: "font-mono uppercase tracking-wider text-[11px]",
  },
  immersive: {
    shell: "rounded-3xl glass shadow-2xl shadow-accent/10",
    item: "rounded-2xl",
    font: "font-display",
  },
  explore: {
    shell: "rounded-2xl border-2 border-line bg-surface shadow-xl backdrop-blur-md",
    item: "rounded-xl",
    font: "font-display font-semibold",
  },
};

/** Tiny colour swatch hinting at each design. */
const swatch: Record<DesignId, string> = {
  minimal: "bg-[linear-gradient(135deg,#f6f4ef_50%,#b9450f_50%)]",
  futuristic: "bg-[linear-gradient(135deg,#05080f_50%,#3cf0c8_50%)]",
  immersive: "bg-[conic-gradient(from_200deg,#7c3aed,#db2777,#38bdf8,#7c3aed)]",
  explore: "bg-[radial-gradient(circle_at_50%_70%,#7fcf6a_38%,#5fb4ff_40%)]",
};

/** Number words read better than digits in the UI copy. */
const countWord = ["zero", "one", "two", "three", "four", "five", "six"][designs.length] ?? String(designs.length);

interface Props {
  /**
   * Compact: a single icon button that opens downward, with the light/dark toggle inside
   * the menu. For designs that need the bottom of the screen (e.g. Explore's joystick).
   */
  compact?: boolean;
}

export function StyleDock({ compact = false }: Props) {
  const { design, mode, setDesign, toggleMode } = useTheme();
  const [open, setOpen] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const s = skin[design];
  const hiddenByScroll = useHideOnScroll();
  // Only tuck the dock away on narrow screens, where it would sit on top of the text.
  const hide = !compact && hiddenByScroll && !open && window.innerWidth < 768;

  // Nudge first-time visitors toward the switcher, once.
  useEffect(() => {
    if (storage.get(HINT_KEY)) return;
    const show = window.setTimeout(() => setShowHint(true), 2500);
    const hide = window.setTimeout(() => setShowHint(false), 9000);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onClick);
    };
  }, [open]);

  const openPanel = () => {
    setOpen((o) => !o);
    setShowHint(false);
    storage.set(HINT_KEY, "1");
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        compact
          ? "relative"
          : "fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom))] right-[calc(0.75rem+env(safe-area-inset-right))] z-[60] transition-all duration-300 sm:bottom-6 sm:right-6",
        hide && "pointer-events-none translate-y-24 opacity-0",
        s.font,
      )}
    >
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Choose a design"
          className={cn(
            "absolute right-0 z-10 w-[min(18rem,calc(100vw-1.5rem))] p-2 text-fg",
            compact ? "top-full mt-2 max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain" : "bottom-full mb-3",
            s.shell,
          )}
        >
          <p className="px-3 pb-1 pt-2 text-xs text-muted">Same content, {countWord} designs</p>
          <ul>
            {designs.map((d) => (
              <li key={d.id}>
                <button
                  type="button"
                  onClick={() => {
                    setDesign(d.id);
                    setOpen(false);
                  }}
                  aria-pressed={design === d.id}
                  className={cn(
                    "flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-fg/5",
                    s.item,
                    design === d.id && "bg-fg/5",
                  )}
                >
                  <span className={cn("size-8 shrink-0 rounded-full ring-1 ring-line", swatch[d.id])} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{d.name}</span>
                    <span className="block truncate text-xs normal-case tracking-normal text-muted">{d.blurb}</span>
                  </span>
                  {design === d.id && <Check className="size-4 text-accent" aria-hidden />}
                </button>
              </li>
            ))}
          </ul>
          {compact && (
            <button
              type="button"
              onClick={toggleMode}
              className={cn("mt-1 flex w-full items-center gap-3 border-t border-line px-3 py-3 text-left text-sm hover:bg-fg/5", s.item)}
            >
              {mode === "dark" ? <Sun className="size-4 text-accent" aria-hidden /> : <Moon className="size-4 text-accent" aria-hidden />}
              {mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            </button>
          )}
        </div>
      )}

      {showHint && !open && (
        <div
          role="status"
          className={cn(
            "absolute right-0 whitespace-nowrap px-3 py-2 text-xs text-fg",
            compact ? "top-full mt-2" : "bottom-full mb-3",
            s.shell,
          )}
        >
          Psst — this site comes in {designs.length} designs
        </div>
      )}

      {compact ? (
        <button
          type="button"
          onClick={openPanel}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label="Change design or colour mode"
          className={cn("grid size-11 place-items-center text-fg hover:border-accent", s.shell, showHint && "animate-pulse")}
        >
          <Palette className="size-4 text-accent" aria-hidden />
        </button>
      ) : (
        <div className={cn("flex items-center gap-1 p-1 text-fg", s.shell)}>
          <button
            type="button"
            onClick={openPanel}
            aria-expanded={open}
            aria-controls={panelId}
            className={cn(
              "flex h-10 items-center gap-2 px-3 text-sm transition-colors hover:bg-fg/5",
              s.item,
              showHint && "animate-pulse",
            )}
          >
            <Palette className="size-4 text-accent" aria-hidden />
            <span>{designs.find((d) => d.id === design)?.name}</span>
          </button>
          <span className="h-5 w-px bg-line" aria-hidden />
          <button
            type="button"
            onClick={toggleMode}
            aria-label={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className={cn("grid size-10 place-items-center transition-colors hover:bg-fg/5", s.item)}
          >
            {mode === "dark" ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
          </button>
        </div>
      )}
    </div>
  );
}
