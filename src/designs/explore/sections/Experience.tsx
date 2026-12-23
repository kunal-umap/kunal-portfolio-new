import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { profile } from "../../../data/profile";
import { cn } from "../../../utils/cn";

/** One tower per company in the world; here each is an expandable card (current role open). */
export function Experience() {
  const [open, setOpen] = useState(0);
  return (
    <ol className="space-y-3">
      {profile.experience.map((r, i) => (
        <li key={r.company} className="overflow-hidden rounded-2xl border border-line">
          <button
            type="button"
            onClick={() => setOpen(open === i ? -1 : i)}
            aria-expanded={open === i}
            className="flex w-full items-center gap-3 p-4 text-left hover:bg-fg/5"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent/15 font-display text-sm font-bold text-accent">
              {r.companyShort.slice(0, 3)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-display font-semibold">{r.company}</span>
              <span className="block truncate text-xs text-muted">
                {r.role} · {r.period}
              </span>
            </span>
            <ChevronDown className={cn("size-4 shrink-0 transition-transform", open === i && "rotate-180")} aria-hidden />
          </button>
          {open === i && (
            <div className="border-t border-line p-4 text-sm">
              <ul className="space-y-2">
                {r.highlights.map((h) => (
                  <li key={h} className="flex gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
                    {h}
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex flex-wrap gap-1.5">
                {r.stack.map((s) => (
                  <span key={s} className="rounded-full bg-fg/5 px-2.5 py-0.5 text-xs text-muted">
                    {s}
                  </span>
                ))}
              </p>
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}
