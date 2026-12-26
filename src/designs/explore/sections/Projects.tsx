import { useState } from "react";
import { Images } from "lucide-react";
import { ProjectCardActions } from "../../../components/ProjectCardActions";
import { usePhoneLimit } from "../../../hooks/usePhoneLimit";
import { ProjectModal } from "../../../components/project-modal/ProjectModal";
import { profile } from "../../../data/profile";
import { cn } from "../../../utils/cn";
import { projectColor } from "../game/config";


export function Projects() {
  const [open, setOpen] = useState<number | null>(null);
  const more = usePhoneLimit(profile.projects.length);
  return (
    <>
    <ul ref={more.listRef} id={more.listId} className="scroll-mt-4 space-y-3">
      {profile.projects.map((p, i) => (
        <li key={p.slug} className={cn("group relative overflow-hidden rounded-2xl border-2 border-line transition-colors hover:border-accent has-[:focus-visible]:border-accent", more.hideOnPhone(i) && "max-md:hidden")}>
          <img src={p.image} alt={`${p.title} screenshot`} loading="lazy" width={1600} height={1000} className="aspect-[16/9] w-full border-b-2 border-line object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
          <div className="p-4">
          <div className="flex items-center gap-2">
            {/* Same colour as this project's floating shape on its Workshop pedestal */}
            <span className="size-3 shrink-0 rounded-full" style={{ background: projectColor(i) }} aria-hidden />
            <h3 className="font-display font-semibold">
              <button type="button" onClick={() => setOpen(i)} className="text-left after:absolute after:inset-0 after:z-[1] after:content-[''] focus-visible:outline-none">
                {p.title}
              </button>
            </h3>
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-bold text-accent" aria-hidden>
              <Images className="size-3.5" /> {p.gallery.length + 1}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted">{p.summary}</p>
          <p className="mt-3 flex flex-wrap gap-1.5">
            {p.stack.map((s) => (
              <span key={s} className="rounded-full bg-fg/5 px-2.5 py-0.5 text-xs text-muted">
                {s}
              </span>
            ))}
          </p>
          <ProjectCardActions
            project={p}
            className="pt-4 font-display text-sm font-bold"
            view="text-accent"
            live="rounded-full border-2 border-accent px-3 py-1 text-accent shadow-[0_3px_0_0_rgb(0_0_0/0.15)] transition-colors hover:bg-accent hover:text-on-accent"
          />
          </div>
        </li>
      ))}
    </ul>
      {more.enabled && (
        <div className="mt-3 flex justify-center md:hidden">
          <button type="button" onClick={more.toggle} aria-expanded={more.expanded} aria-controls={more.listId} className="w-full rounded-xl border-2 border-line bg-surface px-5 py-2.5 font-display text-sm font-bold shadow-[0_3px_0_0_rgb(0_0_0/0.15)] hover:border-accent/60 active:translate-y-px active:shadow-none">
            {more.label}
          </button>
        </div>
      )}
    {open !== null && <ProjectModal projects={profile.projects} startIndex={open} design="explore" onClose={() => setOpen(null)} />}
    </>
  );
}
