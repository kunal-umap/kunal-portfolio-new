import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Copy, CornerDownLeft, Download, Hash, Mail, Moon, Palette, Search, Sun } from "lucide-react";
import { profile, sections } from "../../../data/profile";
import { designs } from "../../../config/designs";
import { useTheme } from "../../../context/ThemeContext";
import { cn } from "../../../utils/cn";
import { scrollToSection } from "../../../utils/scrollToSection";
import { downloadResume, resume } from "../../../data/resume";

interface Command {
  id: string;
  group: "Navigate" | "Actions" | "Design";
  label: string;
  hint?: string;
  icon: ReactNode;
  run: () => void;
}

interface Props {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: Props) {
  const { design, mode, setDesign, toggleMode } = useTheme();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const [toast, setToast] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const commands = useMemo<Command[]>(
    () => [
      { id: "top", group: "Navigate", label: "Top", icon: <Hash className="size-4" />, run: () => window.scrollTo({ top: 0, behavior: "smooth" }) },
      ...sections.map((s, i) => ({
        id: `go-${s.id}`,
        group: "Navigate" as const,
        label: s.label,
        hint: String(i + 1).padStart(2, "0"),
        icon: <Hash className="size-4" />,
        run: () => scrollToSection(s.id),
      })),
      {
        id: "message",
        group: "Actions",
        label: "Send Kunal a message",
        icon: <Mail className="size-4" />,
        run: () => {
          scrollToSection("contact");
          window.setTimeout(() => document.getElementById("contact-name")?.focus({ preventScroll: true }), 600);
        },
      },
      ...(resume
        ? [
            {
              id: "resume",
              group: "Actions" as const,
              label: "Download résumé",
              hint: "PDF",
              icon: <Download className="size-4" />,
              run: downloadResume,
            },
          ]
        : []),
      {
        id: "copy-email",
        group: "Actions",
        label: "Copy email address",
        hint: profile.email,
        icon: <Copy className="size-4" />,
        run: () => {
          navigator.clipboard.writeText(profile.email).then(
            () => setToast("Email copied"),
            () => setToast(profile.email),
          );
        },
      },
      {
        id: "mode",
        group: "Design",
        label: mode === "dark" ? "Switch to light mode" : "Switch to dark mode",
        icon: mode === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />,
        run: toggleMode,
      },
      ...designs
        .filter((d) => d.id !== design)
        .map((d) => ({
          id: `design-${d.id}`,
          group: "Design" as const,
          label: `Switch to ${d.name} design`,
          hint: d.blurb,
          icon: <Palette className="size-4" />,
          run: () => setDesign(d.id),
        })),
    ],
    [design, mode, setDesign, toggleMode],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => `${c.group} ${c.label} ${c.hint ?? ""}`.toLowerCase().includes(q));
  }, [commands, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setCursor(0);
      // On touch devices this doubles as the mobile menu: don't pop the keyboard over it.
      const touch = window.matchMedia("(pointer: coarse)").matches;
      if (!touch) requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => setCursor(0), [query]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 1800);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${cursor}"]`)?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  const execute = (cmd: Command | undefined) => {
    if (!cmd) return;
    onClose();
    cmd.run();
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => (c + 1) % Math.max(filtered.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => (c - 1 + filtered.length) % Math.max(filtered.length, 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      execute(filtered[cursor]);
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  let lastGroup = "";

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[70] flex items-start justify-center bg-bg/70 px-4 pt-[12vh] backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onMouseDown={(e) => e.target === e.currentTarget && onClose()}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Command palette"
              className="hud-frame w-full max-w-xl border border-accent/40 bg-surface shadow-[0_0_60px_-15px_var(--accent)]"
              initial={{ y: -8, scale: 0.98 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: -8, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              onKeyDown={onKeyDown}
            >
              <div className="flex items-center gap-3 border-b border-line px-4">
                <Search className="size-4 text-accent" aria-hidden />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type a command or section…"
                  className="h-14 flex-1 bg-transparent font-mono text-sm text-fg placeholder:text-muted focus:outline-none focus-visible:outline-none"
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="palette-list"
                  aria-activedescendant={filtered[cursor] ? `cmd-${filtered[cursor].id}` : undefined}
                />
                <kbd className="border border-line px-1.5 py-0.5 font-mono text-[10px] text-muted">ESC</kbd>
              </div>

              <ul ref={listRef} id="palette-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
                {filtered.length === 0 && <li className="px-3 py-6 text-center font-mono text-sm text-muted">No matching command.</li>}
                {filtered.map((cmd, i) => {
                  const header = cmd.group !== lastGroup ? cmd.group : null;
                  lastGroup = cmd.group;
                  return (
                    <li key={cmd.id} role="presentation">
                      {header && <p className="px-3 pb-1 pt-3 font-mono text-[10px] uppercase tracking-widest text-muted">{header}</p>}
                      <div
                        id={`cmd-${cmd.id}`}
                        role="option"
                        aria-selected={i === cursor}
                        data-index={i}
                        onMouseMove={() => setCursor(i)}
                        onClick={() => execute(cmd)}
                        className={cn(
                          "flex cursor-pointer items-center gap-3 px-3 py-2.5 text-sm",
                          i === cursor ? "bg-accent/10 text-fg" : "text-muted",
                        )}
                      >
                        <span className={i === cursor ? "text-accent" : ""}>{cmd.icon}</span>
                        <span className="flex-1 truncate">{cmd.label}</span>
                        {cmd.hint && <span className="hidden truncate font-mono text-[11px] text-muted sm:block">{cmd.hint}</span>}
                        {i === cursor && <CornerDownLeft className="size-3.5 text-accent" aria-hidden />}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="flex items-center gap-4 border-t border-line px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-muted">
                <span>↑↓ navigate</span>
                <span className="flex items-center gap-1">
                  <ArrowRight className="size-3" aria-hidden /> enter to run
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.p
            role="status"
            className="fixed bottom-24 left-1/2 z-[75] -translate-x-1/2 border border-accent/50 bg-surface px-4 py-2 font-mono text-xs text-accent"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {toast}
          </motion.p>
        )}
      </AnimatePresence>
    </>
  );
}

/** Global shortcuts: ⌘K / Ctrl+K anywhere, or "/" when not typing in a field. */
export function usePaletteShortcut(open: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
}
