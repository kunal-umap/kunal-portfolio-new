import { useState } from "react";
import { ProjectCardActions } from "../../../components/ProjectCardActions";
import { usePhoneLimit } from "../../../hooks/usePhoneLimit";
import { ProjectModal } from "../../../components/project-modal/ProjectModal";
import { profile } from "../../../data/profile";
import { cn } from "../../../utils/cn";
import { Reveal } from "../components/Reveal";
import { SectionBlock } from "../components/SectionBlock";

export function Projects() {
  const [open, setOpen] = useState<number | null>(null);
  const more = usePhoneLimit(profile.projects.length);

  return (
    <SectionBlock id="projects" index={3} label="Projects">
      {/* With an odd number of projects the first is featured full-width, so the rest pair up; with an even number, a plain grid. */}
      <ol ref={more.listRef} id={more.listId} className="grid scroll-mt-24 gap-x-8 gap-y-14 sm:grid-cols-2">
        {profile.projects.map((p, i) => {
          const featured = i === 0 && profile.projects.length % 2 === 1;
          return (
            <li key={p.slug} className={cn(featured && "sm:col-span-2", more.hideOnPhone(i) && "max-md:hidden")}>
              <Reveal delay={featured ? 0 : (i % 2) * 0.06} className="h-full">
                {/* The title's button stretches over the whole card, so anywhere on it opens the details. */}
                <article className="group relative flex h-full flex-col">
                  <div
                    className={cn(
                      "overflow-hidden rounded-sm border border-line bg-surface transition-shadow group-has-[:focus-visible]:ring-2 group-has-[:focus-visible]:ring-accent",
                      featured ? "aspect-[16/8]" : "aspect-[16/10]",
                    )}
                  >
                    <img
                      src={p.image}
                      alt={`${p.title} screenshot`}
                      loading="lazy"
                      width={1600}
                      height={1000}
                      className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  {/* items-start + small top padding: a button's baseline is its LAST line, so baseline alignment breaks on two-line titles. */}
                  <div className="mt-5 flex items-start gap-3">
                    <span className="shrink-0 pt-2 font-serif text-sm italic text-muted">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="font-serif text-2xl tracking-tight transition-colors group-hover:text-accent">
                      <button
                        type="button"
                        onClick={() => setOpen(i)}
                        className="text-left after:absolute after:inset-0 after:z-[1] after:content-[''] focus-visible:outline-none"
                      >
                        {p.title}
                      </button>
                    </h3>
                  </div>
                  <p className="mt-2 max-w-xl text-fg/80">{p.summary}</p>
                  <p className="mt-3 font-mono text-xs text-muted">{p.stack.slice(0, 4).join(" / ")}</p>
                  <ProjectCardActions
                    project={p}
                    className="pt-4 text-sm"
                    view="text-accent"
                    live="text-muted underline-offset-4 hover:text-accent hover:underline"
                  />
                </article>
              </Reveal>
            </li>
          );
        })}
      </ol>
      {more.enabled && (
        <div className="mt-8 flex justify-center md:hidden">
          <button type="button" onClick={more.toggle} aria-expanded={more.expanded} aria-controls={more.listId} className="font-serif text-lg text-fg underline decoration-accent decoration-2 underline-offset-8 hover:text-accent">
            {more.label}
          </button>
        </div>
      )}
      {open !== null && <ProjectModal projects={profile.projects} startIndex={open} design="minimal" onClose={() => setOpen(null)} />}
    </SectionBlock>
  );
}
