import { ArrowUpRight } from "lucide-react";
import { profile } from "../../../data/profile";

// Matches the floating shapes on the workshop pedestals.
const badges = ["bg-[#ff6b6b]", "bg-[#4dabf7]", "bg-[#51cf66]"];

export function Projects() {
  return (
    <ul className="space-y-3">
      {profile.projects.map((p, i) => (
        <li key={p.slug} className="rounded-2xl border border-line p-4">
          <div className="flex items-center gap-2">
            <span className={`size-3 rounded-full ${badges[i % badges.length]}`} aria-hidden />
            <h3 className="font-display font-semibold">{p.title}</h3>
          </div>
          <p className="mt-2 text-sm text-muted">{p.summary}</p>
          <ul className="mt-2 space-y-1 text-sm">
            {p.highlights.map((h) => (
              <li key={h}>+ {h}</li>
            ))}
          </ul>
          <p className="mt-3 flex flex-wrap gap-1.5">
            {p.stack.map((s) => (
              <span key={s} className="rounded-full bg-fg/5 px-2.5 py-0.5 text-xs text-muted">
                {s}
              </span>
            ))}
          </p>
          {(p.liveUrl || p.repoUrl) && (
            <p className="mt-3 flex gap-4 text-sm font-semibold">
              {p.liveUrl && (
                <a href={p.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent">
                  Live <ArrowUpRight className="size-4" aria-hidden />
                </a>
              )}
              {p.repoUrl && (
                <a href={p.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted hover:text-fg">
                  Code <ArrowUpRight className="size-4" aria-hidden />
                </a>
              )}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
