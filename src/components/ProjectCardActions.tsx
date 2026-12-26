import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Project } from "../types/profile";
import { cn } from "../utils/cn";

interface Props {
  project: Project;
  /** Row spacing/typography for the design (e.g. "pt-5 text-sm"). */
  className?: string;
  /** Look of the "View project" cue. */
  view: string;
  /** Look of the "Live demo" link. */
  live: string;
}

/**
 * The bottom row of every project card, in every design: "View project →" on the left, "Live demo ↗" on the
 * right (only when the project has a liveUrl). `mt-auto` pins it to the bottom of the card so the rows line up
 * across a grid row. The card must be a flex column of full height.
 *
 * "View project" is only a visual cue — the card's stretched title button is the real control, so it's hidden
 * from assistive tech. "Live demo" sits above that stretched button (z-[2]) so it stays clickable.
 */
export function ProjectCardActions({ project, className, view, live }: Props) {
  return (
    // Spacing/typography on the outer box; min-h on the inner row (min-height counts padding, so it must not
    // share a box with the design's top padding). It fits the tallest "Live demo" pill, so "View project"
    // sits at exactly the same height on cards with and without one.
    <div className={cn("mt-auto", className)}>
      <div className="flex min-h-8 items-center justify-between gap-4">
      <span className={cn("inline-flex items-center gap-1.5", view)} aria-hidden>
        View project <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
      </span>
      {project.liveUrl && (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`${project.title} — live demo (opens in a new tab)`}
          className={cn("relative z-[2] inline-flex shrink-0 items-center gap-1", live)}
        >
          Live demo <ArrowUpRight className="size-4" aria-hidden />
        </a>
      )}
      </div>
    </div>
  );
}
