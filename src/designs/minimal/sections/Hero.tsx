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
    <section id="top" className="grid items-center gap-12 pb-24 pt-8 md:pt-24 md:grid-cols-[1fr_16rem] md:pb-32 lg:grid-cols-[1fr_19rem] lg:gap-16">
      <div className="min-w-0">
      {/* Phones: an editorial byline — small portrait beside the name, availability and city underneath. */}
      <Reveal className="md:hidden">
        <div className="flex items-center gap-4">
          {/* Slightly taller than wide (80×92): reads as a portrait, not a squeezed thumbnail. */}
          <div className="relative h-[5.75rem] w-20 shrink-0 overflow-hidden rounded-xl bg-gradient-to-b from-surface to-line/70 ring-1 ring-line">
            <img
              src={profile.photoCutout}
              alt={`Portrait of ${profile.name}`}
              width={1200}
              height={1200}
              className="absolute bottom-0 left-1/2 w-[108%] max-w-none -translate-x-1/2"
            />
          </div>
          <div className="min-w-0">
            <p className="font-serif text-xl leading-tight">{profile.name}</p>
            <p className="mt-1 flex items-start gap-2 text-sm leading-snug text-muted">
              {/* Top-aligned so the dot stays on the first line when the text wraps on narrow phones. */}
              <span className="relative mt-[0.4em] flex size-2 shrink-0">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              <span>{profile.availability}</span>
            </p>
            <p className="text-sm text-muted">{profile.location}</p>
          </div>
        </div>
      </Reveal>

      <Reveal className="hidden md:block">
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
        <h1 className="mt-7 max-w-4xl font-serif md:mt-8 text-[2.6rem] leading-[1.05] tracking-tight sm:text-6xl lg:text-[4.25rem]">
          <Headline />
        </h1>
      </Reveal>

      <Reveal delay={0.12}>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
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
      </div>

      {/* Tablet/desktop: studio-style portrait — the cut-out on a soft paper-toned panel, in a plain rounded frame. */}
      <Reveal delay={0.1} className="hidden md:block">
        <figure>
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-gradient-to-b from-surface to-line/70 ring-1 ring-line">
            <img
              src={profile.photoCutout}
              alt={`Portrait of ${profile.name}`}
              width={1200}
              height={1200}
              className="absolute inset-x-0 bottom-0 w-full scale-[1.18] origin-bottom object-contain"
            />
          </div>
          <figcaption className="mt-3 flex items-baseline justify-between text-sm">
            <span className="font-serif text-base">{profile.name}</span>
            <span className="text-muted">{profile.location.split(",")[0]}</span>
          </figcaption>
        </figure>
      </Reveal>
    </section>
  );
}
