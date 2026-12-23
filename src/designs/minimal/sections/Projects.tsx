import { ArrowUpRight } from "lucide-react";
import { profile } from "../../../data/profile";
import { Reveal } from "../components/Reveal";
import { SectionBlock } from "../components/SectionBlock";

export function Projects() {
  return (
    <SectionBlock id="projects" index={3} label="Projects">
      <ol className="divide-y divide-line border-y border-line">
        {profile.projects.map((p, i) => (
          <li key={p.slug}>
            <Reveal>
              <article className="grid gap-4 py-8 transition-colors md:grid-cols-[3rem_1fr]">
                <span className="font-serif text-sm italic text-muted">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="font-serif text-2xl tracking-tight">{p.title}</h3>
                    <div className="flex gap-4 text-sm">
                      {p.liveUrl && (
                        <a href={p.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
                          Live <ArrowUpRight className="size-3.5" aria-hidden />
                        </a>
                      )}
                      {p.repoUrl && (
                        <a href={p.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted hover:text-fg">
                          Code <ArrowUpRight className="size-3.5" aria-hidden />
                        </a>
                      )}
                    </div>
                  </div>
                  <p className="mt-3 max-w-2xl leading-relaxed text-fg/85">{p.summary}</p>
                  <ul className="mt-3 space-y-1 text-sm text-muted">
                    {p.highlights.map((h) => (
                      <li key={h}>— {h}</li>
                    ))}
                  </ul>
                  <p className="mt-4 font-mono text-xs text-muted">{p.stack.join(" / ")}</p>
                </div>
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
    </SectionBlock>
  );
}
