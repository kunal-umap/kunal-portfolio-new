import type { ReactNode } from "react";
import { cn } from "../../../utils/cn";

/** Bordered HUD box with animated corner brackets. */
export function Panel({ children, className, as: Tag = "div" }: { children: ReactNode; className?: string; as?: "div" | "article" | "li" }) {
  return <Tag className={cn("hud-frame border border-line bg-surface/60 backdrop-blur-sm", className)}>{children}</Tag>;
}

export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block border border-line px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-muted">
      {children}
    </span>
  );
}
