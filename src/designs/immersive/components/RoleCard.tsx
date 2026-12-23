import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Role } from "../../../types/profile";
import { cn } from "../../../utils/cn";

const PREVIEW = 4;

export function RoleCard({ role }: { role: Role }) {
  const [expanded, setExpanded] = useState(false);
  const collapsible = role.highlights.length > PREVIEW + 1;
  const shown = expanded || !collapsible ? role.highlights : role.highlights.slice(0, PREVIEW);

  return (
    <article className="glass rounded-3xl p-5 md:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-xl font-semibold md:text-2xl">{role.company}</h3>
        <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">{role.period}</span>
      </div>
      <p className="mt-1 text-muted">
        {role.role} · {role.location}
      </p>
      <ul className="mt-5 grid gap-3 text-[0.95rem] leading-relaxed md:grid-cols-2">
        {shown.map((h) => (
          <li key={h} className="rounded-2xl bg-fg/[0.03] p-4">
            {h}
          </li>
        ))}
      </ul>
      {collapsible && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          className="mt-3 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-accent hover:bg-accent/10"
        >
          {expanded ? "Show less" : `Show all ${role.highlights.length}`}
          <ChevronDown className={cn("size-4 transition-transform", expanded && "rotate-180")} aria-hidden />
        </button>
      )}
      <ul className="mt-5 flex flex-wrap gap-2" aria-label="Stack">
        {role.stack.map((s) => (
          <li key={s} className="rounded-full border border-line px-3 py-1 text-xs text-muted">
            {s}
          </li>
        ))}
      </ul>
    </article>
  );
}
