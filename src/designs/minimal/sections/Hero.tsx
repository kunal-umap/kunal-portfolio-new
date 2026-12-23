import { ArrowDown, ArrowRight, Check, Copy } from "lucide-react";
import { profile } from "../../../data/profile";
import { useCopy } from "../../../hooks/useCopy";
import { Reveal } from "../components/Reveal";

function Headline() {
  const { headline, headlineEmphasis } = profile;
  const at = headline.indexOf(headlineEmphasis);
  if (at < 0) return <>{headline}</>;
  return (
    <>
      {headline.slice(0, at)}
      <em className="text-accent">{headlineEmphasis}</em>
      {headline.slice(at + headlineEmphasis.length)}
    </>
  );
}

export function Hero() {
  const { copied, copy } = useCopy();

  return (
    <section id="top" className="pb-24 pt-20 md:pb-32 md:pt-28">
      <Reveal>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-2">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            {profile.availability}
          </span>
          <span aria-hidden>·</span>
          <span>{profile.location}</span>
        </p>
      </Reveal>

      <Reveal delay={0.05}>
        <h1 className="mt-8 max-w-4xl font-serif text-[2.6rem] leading-[1.05] tracking-tight sm:text-6xl md:text-7xl">
          <Headline />
        </h1>
      </Reveal>

      <Reveal delay={0.12}>
        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted">
          {profile.intro}
        </p>
      </Reveal>

      <Reveal delay={0.18}>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 text-sm">
          <a
            href="#contact"
            className="group inline-flex items-center gap-2 rounded-full bg-fg px-5 py-3 text-bg transition-transform hover:-translate-y-0.5"
          >
            Get in touch
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </a>
          <a href="#experience" className="inline-flex items-center gap-2 text-muted transition-colors hover:text-fg">
            See my work <ArrowDown className="size-4" aria-hidden />
          </a>
          <button
            type="button"
            onClick={() => copy(profile.email)}
            className="inline-flex items-center gap-2 text-muted transition-colors hover:text-fg"
          >
            {copied ? <Check className="size-4 text-accent" aria-hidden /> : <Copy className="size-4" aria-hidden />}
            <span aria-live="polite">{copied ? "Email copied" : profile.email}</span>
          </button>
        </div>
      </Reveal>
    </section>
  );
}
