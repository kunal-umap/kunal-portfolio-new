import { profile } from "../../../data/profile";
import { Reveal } from "../components/Reveal";
import { SectionBlock } from "../components/SectionBlock";

export function About() {
  const { education } = profile;
  return (
    <SectionBlock id="about" index={1} label="About">
      <div className="max-w-2xl space-y-5 text-lg leading-relaxed text-fg/85">
        {profile.about.map((p, i) => (
          <Reveal key={i} delay={i * 0.05}>
            <p>{p}</p>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 border-y border-line py-10 md:grid-cols-4">
          {profile.stats.map((s) => (
            <div key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="block font-serif text-4xl tracking-tight">{s.value}</span>
                <span className="mt-1 block text-sm text-muted">{s.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>

      <Reveal>
        <div className="mt-10 flex flex-col gap-1 text-sm sm:flex-row sm:items-baseline sm:justify-between">
          <p>
            <span className="text-muted">Education — </span>
            {education.degree}, {education.school}
          </p>
          <p className="text-muted">
            {education.period} · {education.grade}
          </p>
        </div>
      </Reveal>
    </SectionBlock>
  );
}
