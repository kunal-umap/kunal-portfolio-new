import { profile } from "../../../data/profile";
import { Reveal } from "../components/Reveal";
import { SectionBlock } from "../components/SectionBlock";

export function Skills() {
  return (
    <SectionBlock id="skills" index={4} label="Skills">
      <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
        {profile.skills.map((g, i) => (
          <Reveal key={g.name} delay={(i % 2) * 0.05}>
            <dt className="text-xs uppercase tracking-[0.18em] text-muted">{g.name}</dt>
            <dd className="mt-2 text-lg leading-relaxed">{g.items.join(", ")}</dd>
          </Reveal>
        ))}
      </dl>
    </SectionBlock>
  );
}
