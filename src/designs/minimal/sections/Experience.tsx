import { useState } from "react";
import { profile } from "../../../data/profile";
import type { Role } from "../../../types/profile";
import { Reveal } from "../components/Reveal";
import { SectionBlock } from "../components/SectionBlock";

const PREVIEW_COUNT = 2;

function RoleEntry({ role }: { role: Role }) {
  const [expanded, setExpanded] = useState(false);
  // Collapsing to hide a single line isn't worth the extra click.
  const collapsible = role.highlights.length > PREVIEW_COUNT + 1;
  const hidden = role.highlights.length - PREVIEW_COUNT;
  const shown = expanded || !collapsible ? role.highlights : role.highlights.slice(0, PREVIEW_COUNT);

  return (
    <article className="group">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h3 className="font-serif text-2xl tracking-tight">
          {role.role} <span className="text-muted">at</span> {role.company}
        </h3>
        <p className="shrink-0 font-mono text-xs text-muted">
          {role.period} · {role.location}
        </p>
      </div>
      <p className="mt-2 text-muted">{role.summary}</p>

      <ul className="mt-5 space-y-2.5 text-[0.95rem] leading-relaxed">
        {shown.map((h) => (
          <li key={h} className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2.5 before:bg-accent">
            {h}
          </li>
        ))}
      </ul>

      {collapsible && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          className="mt-3 text-sm text-accent underline-offset-4 hover:underline"
        >
          {expanded ? "Show less" : `Show ${hidden} more`}
        </button>
      )}

      <p className="mt-5 text-sm text-muted">{role.stack.join(" · ")}</p>
    </article>
  );
}

export function Experience() {
  return (
    <SectionBlock id="experience" index={2} label="Experience">
      <div className="space-y-16">
        {profile.experience.map((role) => (
          <Reveal key={role.company}>
            <RoleEntry role={role} />
          </Reveal>
        ))}
      </div>
    </SectionBlock>
  );
}
