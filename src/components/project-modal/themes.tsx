import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import type { DesignId } from "../../config/designs";
import { projectColor } from "../../designs/explore/game/config";
import { cn } from "../../utils/cn";
import { Gallery } from "./Gallery";
import { pad, TITLE_ID, type ModalContext, type ModalTheme } from "./types";

/** Neighbouring project titles, for "previous / next" labels. */
function neighbours({ projects, index }: ModalContext) {
  const n = projects.length;
  return { prev: projects[(index - 1 + n) % n], next: projects[(index + 1) % n] };
}

function Links({ ctx, live, source }: { ctx: ModalContext; live: string; source: string }) {
  const { liveUrl, repoUrl } = ctx.project;
  if (!liveUrl && !repoUrl) return null;
  return (
    <div className="flex flex-wrap items-center gap-3">
      {liveUrl && (
        <a href={liveUrl} target="_blank" rel="noreferrer" className={cn("inline-flex items-center gap-2", live)}>
          Visit live site <ArrowUpRight className="size-4" aria-hidden />
        </a>
      )}
      {repoUrl && (
        <a href={repoUrl} target="_blank" rel="noreferrer" className={cn("inline-flex items-center gap-2", source)}>
          Source code <ArrowUpRight className="size-4" aria-hidden />
        </a>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Minimal — an editorial spread: serif, hairlines, captions below.   */
/* ------------------------------------------------------------------ */
const minimal: ModalTheme = {
  panel: "rounded-lg border border-line bg-bg font-sans shadow-2xl",
  Header: (ctx) => (
    <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3.5 sm:px-7">
      <nav aria-label="Projects" className="no-scrollbar flex gap-5 overflow-x-auto">
        {ctx.projects.map((p, i) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => ctx.pick(i)}
            aria-current={i === ctx.index}
            className={cn(
              "flex shrink-0 items-baseline gap-1.5 py-1 font-serif text-[0.95rem] transition-colors",
              i === ctx.index ? "text-fg underline decoration-accent decoration-2 underline-offset-[10px]" : "text-muted hover:text-fg",
            )}
          >
            <span className="text-xs italic">{pad(i + 1)}</span>
            <span className="hidden sm:inline">{p.title}</span>
          </button>
        ))}
      </nav>
      <button type="button" onClick={ctx.onClose} className="inline-flex shrink-0 items-center gap-1.5 text-sm text-muted hover:text-fg">
        Close <X className="size-4" aria-hidden />
      </button>
    </div>
  ),
  Gallery: (ctx) => (
    <Gallery
      ctx={ctx}
      style={{
        wrap: "sm:p-7 lg:pr-3",
        frame: "rounded-sm border border-line bg-surface",
        nav: "rounded-full border border-line bg-bg/90 text-fg hover:bg-bg",
        captionPlacement: "below",
        caption: (text, n, total) => (
          <>
            <span className="font-serif italic text-muted">{text}</span>
            <span className="font-mono text-xs text-muted">
              {pad(n)} / {pad(total)}
            </span>
          </>
        ),
        thumb: "rounded-sm border border-line",
        thumbActive: "border-fg",
      }}
    />
  ),
  Details: (ctx) => (
    <div className="px-5 pb-6 sm:px-7 lg:py-7 lg:pl-5">
      <p className="font-serif text-sm italic text-accent">
        {pad(ctx.index + 1)} <span className="text-muted">/ {pad(ctx.projects.length)}</span>
      </p>
      <h2 id={TITLE_ID} className="mt-2 font-serif text-4xl tracking-tight">
        {ctx.project.title}
      </h2>
      <p className="mt-4 text-lg leading-relaxed text-fg/85">{ctx.project.description}</p>
      {ctx.project.highlights.length > 0 && (
        <ul className="mt-6 space-y-2.5 border-t border-line pt-6 text-[0.95rem] leading-relaxed">
          {ctx.project.highlights.map((h) => (
            <li key={h} className="relative pl-5 before:absolute before:left-0 before:top-[0.75em] before:h-px before:w-2.5 before:bg-accent">
              {h}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6 text-xs uppercase tracking-[0.18em] text-muted">Built with</p>
      <p className="mt-1.5 font-mono text-xs text-fg/80">{ctx.project.stack.join(" / ")}</p>
      <div className="mt-6">
        <Links ctx={ctx} live="rounded-full bg-fg px-5 py-2.5 text-sm text-bg" source="text-sm text-muted underline-offset-4 hover:text-accent hover:underline" />
      </div>
    </div>
  ),
  Footer: (ctx) => {
    const { prev, next } = neighbours(ctx);
    return (
      <div className="flex items-center justify-between gap-4 border-t border-line px-5 py-4 text-sm sm:px-7">
        <button type="button" onClick={ctx.prev} className="group inline-flex min-w-0 items-center gap-2 text-muted hover:text-fg">
          <ArrowLeft className="size-4 shrink-0 transition-transform group-hover:-translate-x-0.5" aria-hidden />
          <span className="truncate">
            <span className="hidden sm:inline">Previous · </span>
            <span className="font-serif text-base text-fg">{prev.title}</span>
          </span>
        </button>
        <button type="button" onClick={ctx.next} className="group inline-flex min-w-0 items-center gap-2 text-right text-muted hover:text-fg">
          <span className="truncate">
            <span className="hidden sm:inline">Next · </span>
            <span className="font-serif text-base text-fg">{next.title}</span>
          </span>
          <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </button>
      </div>
    );
  },
};

/* ------------------------------------------------------------------ */
/* Futuristic — a HUD dossier: mono labels, grid, brackets, scanline. */
/* ------------------------------------------------------------------ */
const futuristic: ModalTheme = {
  panel: "hud-frame border border-line bg-bg font-grotesk shadow-[0_0_60px_-20px_var(--accent)]",
  decor: <div className="hud-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_75%)]" aria-hidden />,
  Header: (ctx) => (
    <div className="flex items-center gap-3 border-b border-line bg-surface/70 px-4 py-2 font-mono text-[11px] uppercase tracking-widest">
      <span className="hidden shrink-0 items-center gap-2 text-accent md:flex">
        <span className="size-1.5 animate-pulse rounded-full bg-accent" /> dossier://prj-{pad(ctx.index + 1)}
      </span>
      <nav aria-label="Projects" className="no-scrollbar flex min-w-0 flex-1 gap-1.5 overflow-x-auto md:justify-center">
        {ctx.projects.map((p, i) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => ctx.pick(i)}
            aria-current={i === ctx.index}
            className={cn(
              "shrink-0 border px-2.5 py-1.5 transition-colors",
              i === ctx.index ? "border-accent/60 bg-accent/10 text-accent" : "border-transparent text-muted hover:border-line hover:text-fg",
            )}
          >
            [{pad(i + 1)}] <span className="hidden sm:inline">{p.title}</span>
          </button>
        ))}
      </nav>
      <button type="button" onClick={ctx.onClose} className="inline-flex shrink-0 items-center gap-1.5 border border-line px-2.5 py-1.5 text-muted hover:border-accent/60 hover:text-accent">
        <span className="hidden sm:inline">esc</span> <X className="size-3.5" aria-hidden />
      </button>
    </div>
  ),
  Gallery: (ctx) => (
    <Gallery
      ctx={ctx}
      style={{
        wrap: "sm:p-6 lg:pr-3",
        frame: "hud-frame border border-line bg-surface",
        nav: "border border-line bg-bg/85 text-fg hover:border-accent/60 hover:text-accent",
        captionPlacement: "overlay",
        caption: (text, n, total) => (
          <>
            <span className="font-mono text-xs uppercase tracking-wider">&gt; {text}</span>
            <span className="font-mono text-xs text-accent">
              img {pad(n)}/{pad(total)}
            </span>
          </>
        ),
        thumb: "border border-line",
        thumbActive: "border-accent",
        overlay: (
          <>
            <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgb(0_0_0/0.08)_0_1px,transparent_1px_3px)]" aria-hidden />
            <span className="scan-box pointer-events-none absolute inset-x-0 z-[5] h-px bg-accent/70 shadow-[0_0_10px_1px_var(--accent)]" aria-hidden />
          </>
        ),
      }}
    />
  ),
  Details: (ctx) => (
    <div className="px-5 pb-6 sm:px-6 lg:py-6 lg:pl-4">
      <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
        prj-{pad(ctx.index + 1)} <span className="text-accent">//</span> build log
      </p>
      <h2 id={TITLE_ID} className="mt-2 font-grotesk text-3xl font-semibold tracking-tight">
        {ctx.project.title}
      </h2>
      <p className="mt-3 leading-relaxed text-muted">{ctx.project.description}</p>
      {ctx.project.highlights.length > 0 && (
        <>
          <p className="mt-6 font-mono text-[11px] uppercase tracking-widest text-accent">&gt; highlights</p>
          <ul className="mt-3 space-y-2.5">
            {ctx.project.highlights.map((h) => (
              <li key={h} className="flex gap-3 text-[0.95rem] leading-relaxed">
                <span className="font-mono text-accent">›</span>
                {h}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-6 font-mono text-[11px] uppercase tracking-widest text-accent">&gt; stack</p>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {ctx.project.stack.map((s) => (
          <li key={s} className="border border-line px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-muted">
            {s}
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <Links
          ctx={ctx}
          live="bg-accent px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-widest text-on-accent hover:shadow-[0_0_30px_-4px_var(--accent)]"
          source="border border-line px-4 py-2.5 font-mono text-xs uppercase tracking-widest hover:border-accent/60"
        />
      </div>
    </div>
  ),
  Footer: (ctx) => {
    const { prev, next } = neighbours(ctx);
    return (
      <div className="flex items-center justify-between gap-3 border-t border-line bg-surface/70 px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest">
        <button type="button" onClick={ctx.prev} className="min-w-0 truncate text-muted hover:text-accent">
          ◂ prev <span className="hidden text-fg sm:inline">: {prev.title}</span>
        </button>
        <span className="hidden text-muted sm:inline">
          {pad(ctx.index + 1)} / {pad(ctx.projects.length)}
        </span>
        <button type="button" onClick={ctx.next} className="min-w-0 truncate text-muted hover:text-accent">
          next <span className="hidden text-fg sm:inline">: {next.title}</span> ▸
        </button>
      </div>
    );
  },
};

/* ------------------------------------------------------------------ */
/* Immersive — frosted glass with soft violet/pink glows.             */
/* ------------------------------------------------------------------ */
const immersive: ModalTheme = {
  panel: "glass overflow-hidden rounded-[2rem] font-sans shadow-2xl shadow-accent/25",
  decor: (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute -left-24 -top-24 size-80 rounded-full bg-accent/30 blur-3xl" />
      <div className="absolute -bottom-28 -right-20 size-80 rounded-full bg-accent-2/25 blur-3xl" />
    </div>
  ),
  Header: (ctx) => (
    <div className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
      <nav aria-label="Projects" className="glass no-scrollbar flex min-w-0 gap-1 overflow-x-auto rounded-full p-1">
        {ctx.projects.map((p, i) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => ctx.pick(i)}
            aria-current={i === ctx.index}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 font-display text-sm transition-all",
              i === ctx.index ? "bg-gradient-to-r from-accent to-accent-2 text-white shadow-md shadow-accent/30" : "text-muted hover:text-fg",
            )}
          >
            {p.title}
          </button>
        ))}
      </nav>
      <button type="button" onClick={ctx.onClose} aria-label="Close" className="glass grid size-10 shrink-0 place-items-center rounded-full transition hover:scale-105">
        <X className="size-5" aria-hidden />
      </button>
    </div>
  ),
  Gallery: (ctx) => (
    <Gallery
      ctx={ctx}
      style={{
        wrap: "sm:p-5 lg:pr-3",
        frame: "rounded-3xl ring-1 ring-fg/10 shadow-xl shadow-black/20",
        nav: "glass rounded-full text-fg hover:scale-105",
        captionPlacement: "overlay",
        caption: (text, n, total) => (
          <>
            <span className="font-display">{text}</span>
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs tabular-nums backdrop-blur">
              {n} / {total}
            </span>
          </>
        ),
        thumb: "rounded-2xl",
        thumbActive: "ring-2 ring-accent",
      }}
    />
  ),
  Details: (ctx) => (
    <div className="px-5 pb-6 sm:px-6 lg:py-6 lg:pl-4">
      <p className="font-display text-xs font-medium uppercase tracking-[0.2em] text-accent">Project {pad(ctx.index + 1)}</p>
      <h2 id={TITLE_ID} className="text-gradient mt-2 w-fit font-display text-4xl font-semibold leading-tight">
        {ctx.project.title}
      </h2>
      <p className="mt-3 leading-relaxed text-muted">{ctx.project.description}</p>
      {ctx.project.highlights.length > 0 && (
        <ul className="mt-5 grid gap-2">
          {ctx.project.highlights.map((h) => (
            <li key={h} className="flex gap-3 rounded-2xl bg-fg/[0.04] p-3 text-[0.95rem] leading-relaxed">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gradient-to-br from-accent to-accent-2" aria-hidden />
              {h}
            </li>
          ))}
        </ul>
      )}
      <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Built with">
        {ctx.project.stack.map((s) => (
          <li key={s} className="rounded-full border border-line px-3 py-1 text-xs text-muted">
            {s}
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <Links
          ctx={ctx}
          live="rounded-full bg-gradient-to-r from-accent to-accent-2 px-5 py-2.5 font-display text-sm font-medium text-white shadow-lg shadow-accent/30"
          source="glass rounded-full px-5 py-2.5 font-display text-sm"
        />
      </div>
    </div>
  ),
  Footer: (ctx) => {
    const { prev, next } = neighbours(ctx);
    const pill = "glass group inline-flex min-w-0 items-center gap-2 rounded-full px-4 py-2 font-display text-sm transition hover:scale-[1.02]";
    return (
      <div className="flex items-center justify-between gap-3 px-4 pb-4 sm:px-5 sm:pb-5">
        <button type="button" onClick={ctx.prev} className={pill}>
          <ArrowLeft className="size-4 shrink-0 text-accent transition-transform group-hover:-translate-x-0.5" aria-hidden />
          <span className="truncate">{prev.title}</span>
        </button>
        <div className="hidden gap-1.5 sm:flex" aria-hidden>
          {ctx.projects.map((p, i) => (
            <span key={p.slug} className={cn("h-1.5 rounded-full transition-all", i === ctx.index ? "w-6 bg-gradient-to-r from-accent to-accent-2" : "w-1.5 bg-fg/20")} />
          ))}
        </div>
        <button type="button" onClick={ctx.next} className={pill}>
          <span className="truncate">{next.title}</span>
          <ArrowRight className="size-4 shrink-0 text-accent transition-transform group-hover:translate-x-0.5" aria-hidden />
        </button>
      </div>
    );
  },
};

/* ------------------------------------------------------------------ */
/* Explore — chunky game UI, like the Workshop landmark's panel.      */
/* ------------------------------------------------------------------ */
const WORKSHOP = "#ffc23d";
const chunky = "shadow-[0_3px_0_0_rgb(0_0_0/0.18)] active:translate-y-px active:shadow-none";

const explore: ModalTheme = {
  panel: "rounded-3xl border-2 border-line bg-bg font-sans shadow-2xl",
  Header: (ctx) => (
    <div className="border-b-2 border-line p-4">
      <div className="flex items-center gap-3">
        <span className="size-3 shrink-0 rounded-full" style={{ background: WORKSHOP, boxShadow: `0 0 12px ${WORKSHOP}` }} aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted">Workshop</p>
          <p className="font-display text-xl font-bold leading-tight">Projects</p>
        </div>
        <button type="button" onClick={ctx.onClose} aria-label="Close" className="grid size-9 shrink-0 place-items-center rounded-full bg-fg/10 hover:bg-fg/15">
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <nav aria-label="Projects" className="no-scrollbar -mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
        {ctx.projects.map((p, i) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => ctx.pick(i)}
            aria-current={i === ctx.index}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-full border-2 px-3 py-1.5 font-display text-sm font-bold transition",
              chunky,
              i === ctx.index ? "border-accent bg-accent text-on-accent" : "border-line bg-surface hover:border-accent/60",
            )}
          >
            <span className="size-2.5 rounded-full ring-2 ring-white/70" style={{ background: projectColor(i) }} aria-hidden />
            {p.title}
          </button>
        ))}
      </nav>
    </div>
  ),
  Gallery: (ctx) => (
    <Gallery
      ctx={ctx}
      style={{
        wrap: "sm:p-5 lg:pr-3",
        frame: "rounded-2xl border-2 border-line",
        nav: cn("rounded-full bg-surface text-fg hover:bg-bg", chunky),
        captionPlacement: "overlay",
        caption: (text, n, total) => (
          <>
            <span className="font-display font-bold">{text}</span>
            <span className="rounded-full bg-black/40 px-2 py-0.5 text-xs font-bold tabular-nums">
              {n}/{total}
            </span>
          </>
        ),
        thumb: "rounded-lg border-2 border-line",
        thumbActive: "border-accent",
      }}
    />
  ),
  Details: (ctx) => (
    <div className="px-5 pb-6 lg:py-6 lg:pl-3 lg:pr-6">
      <h2 id={TITLE_ID} className="flex items-center gap-2.5 font-display text-3xl font-bold leading-tight">
        <span className="size-3.5 shrink-0 rounded-full" style={{ background: projectColor(ctx.index) }} aria-hidden />
        {ctx.project.title}
      </h2>
      <p className="mt-3 leading-relaxed text-muted">{ctx.project.description}</p>
      {ctx.project.highlights.length > 0 && (
        <ul className="mt-5 space-y-2">
          {ctx.project.highlights.map((h) => (
            <li key={h} className="flex gap-2.5 rounded-xl border-2 border-line p-3 text-[0.95rem] leading-relaxed">
              <span className="font-display font-bold text-accent">+</span>
              {h}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-5 text-xs font-bold uppercase tracking-widest text-muted">Built with</p>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {ctx.project.stack.map((s) => (
          <li key={s} className="rounded-full border-2 border-line px-3 py-0.5 text-sm font-semibold">
            {s}
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <Links
          ctx={ctx}
          live={cn("rounded-xl bg-accent px-5 py-2.5 font-display font-bold text-on-accent", chunky)}
          source={cn("rounded-xl border-2 border-line bg-surface px-5 py-2 font-display font-bold", chunky)}
        />
      </div>
    </div>
  ),
  Footer: (ctx) => {
    const { prev, next } = neighbours(ctx);
    const btn = cn("inline-flex min-w-0 items-center gap-2 rounded-xl border-2 border-line bg-surface px-4 py-2 font-display text-sm font-bold hover:border-accent/60", chunky);
    return (
      <div className="flex items-center justify-between gap-3 border-t-2 border-line p-4">
        <button type="button" onClick={ctx.prev} className={btn}>
          <ArrowLeft className="size-4 shrink-0" aria-hidden />
          <span className="truncate">{prev.title}</span>
        </button>
        <button type="button" onClick={ctx.next} className={btn}>
          <span className="truncate">{next.title}</span>
          <ArrowRight className="size-4 shrink-0" aria-hidden />
        </button>
      </div>
    );
  },
};

export const themes: Record<DesignId, ModalTheme> = { minimal, futuristic, immersive, explore };
