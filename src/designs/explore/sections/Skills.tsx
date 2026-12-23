import { profile } from "../../../data/profile";

// Same colours as the crystals in the garden, one per skill group.
const crystal = ["#b07cff", "#7c9bff", "#ff7ccf", "#5ce1e6", "#ffd166", "#9cff8f"];

export function Skills() {
  return (
    <dl className="space-y-4">
      {profile.skills.map((g, i) => (
        <div key={g.name}>
          <dt className="flex items-center gap-2 font-display text-sm font-semibold">
            <span className="size-2.5 rotate-45" style={{ background: crystal[i % crystal.length] }} aria-hidden />
            {g.name}
          </dt>
          <dd className="mt-2 flex flex-wrap gap-1.5">
            {g.items.map((s) => (
              <span key={s} className="rounded-full border border-line px-3 py-1 text-sm">
                {s}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
