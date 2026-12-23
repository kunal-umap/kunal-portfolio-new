import type { ReactNode } from "react";
import type { SectionId } from "../../../types/profile";

interface Props {
  id: SectionId;
  index: number;
  label: string;
  children: ReactNode;
}

/** Editorial two-column section: a sticky numbered label on the left, content on the right. */
export function SectionBlock({ id, index, label, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="grid gap-6 border-t border-line py-20 md:grid-cols-[10rem_1fr] md:gap-12 md:py-28">
      <header className="md:sticky md:top-24 md:self-start">
        <p className="font-serif text-sm italic text-accent">{String(index).padStart(2, "0")}</p>
        <h2 id={`${id}-title`} className="mt-1 text-xs font-medium uppercase tracking-[0.18em] text-muted">
          {label}
        </h2>
      </header>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
