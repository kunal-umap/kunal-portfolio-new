import { useEffect, useState } from "react";
import { Command } from "lucide-react";
import { profile, sections } from "../../../data/profile";
import { useActiveSection } from "../../../hooks/useActiveSection";
import { cn } from "../../../utils/cn";
import { ResumeLink } from "../../../components/ResumeLink";

const ids = sections.map((s) => s.id);

function useClock(timeZone: string) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(now);
}

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

export function Sidebar({ onOpenPalette }: { onOpenPalette: () => void }) {
  const active = useActiveSection(ids);
  const time = useClock(profile.timezone);

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col justify-between border-r border-line bg-bg/70 p-6 backdrop-blur-md lg:flex">
      <div>
        <a href="#top" className="block">
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-accent">operator</span>
          <span className="mt-1 block font-grotesk text-xl font-semibold tracking-tight">{profile.name}</span>
        </a>

        <nav aria-label="Sections" className="mt-12">
          <ul className="space-y-1 font-mono text-xs uppercase tracking-widest">
            {sections.map((s, i) => {
              const isActive = active === s.id;
              return (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "group flex items-center gap-3 py-2 transition-colors",
                      isActive ? "text-accent" : "text-muted hover:text-fg",
                    )}
                  >
                    <span className="w-6 text-[10px] opacity-70">{String(i + 1).padStart(2, "0")}</span>
                    <span className={cn("h-px bg-current transition-all duration-300", isActive ? "w-8" : "w-3 group-hover:w-6")} />
                    {s.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="space-y-5 font-mono text-[11px] uppercase tracking-wider text-muted">
        <ResumeLink className="hud-frame flex w-full items-center justify-between border border-accent/50 bg-accent/[0.06] px-3 py-2.5 text-accent transition-colors hover:bg-accent/15">
          <span>Download résumé</span>
          <span aria-hidden>.pdf ↓</span>
        </ResumeLink>
        <button
          type="button"
          onClick={onOpenPalette}
          className="hud-frame flex w-full items-center justify-between border border-line px-3 py-2.5 text-left transition-colors hover:border-accent/60 hover:text-fg"
        >
          <span>Command menu</span>
          <kbd className="flex items-center gap-0.5 text-accent">
            {isMac ? <Command className="size-3" aria-label="Cmd" /> : "Ctrl+"}K
          </kbd>
        </button>
        <dl className="space-y-1.5">
          <div className="flex justify-between">
            <dt>Local time</dt>
            <dd className="tabular-nums text-fg">{time}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Base</dt>
            <dd className="text-fg">{profile.location.split(",")[0]}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt>Status</dt>
            <dd className="flex items-center gap-1.5 text-accent">
              <span className="size-1.5 animate-pulse rounded-full bg-accent" /> Open to work
            </dd>
          </div>
        </dl>
      </div>
    </aside>
  );
}

export function MobileBar({ onOpenPalette }: { onOpenPalette: () => void }) {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-bg/80 px-5 backdrop-blur-md lg:hidden">
      <a href="#top" className="font-grotesk font-semibold tracking-tight">
        {profile.name}
      </a>
      <button
        type="button"
        onClick={onOpenPalette}
        className="border border-line px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest text-accent"
      >
        Menu
      </button>
    </header>
  );
}
