import { Download } from "lucide-react";
import { profile } from "../../../data/profile";
import { ResumeLink } from "../../../components/ResumeLink";

export function About() {
  const { education } = profile;
  return (
    <div className="space-y-5">
      {/* Sticker-style portrait, like a driver's card */}
      <div className="flex items-center gap-4">
        <img
          src={profile.photo}
          alt={`Portrait of ${profile.name}`}
          width={1600}
          height={1600}
          className="size-24 shrink-0 -rotate-3 rounded-2xl border-4 border-white bg-gradient-to-b from-[#ffd8c2] to-[#ff9f7a] object-cover shadow-[0_4px_0_0_rgb(0_0_0/0.2)] dark:border-fg/80"
        />
        <div>
          <p className="font-display text-lg font-bold leading-tight">{profile.name}</p>
          <p className="text-sm text-muted">{profile.role}</p>
          <p className="mt-1 inline-block rounded-full bg-accent-2/15 px-2.5 py-0.5 text-xs font-semibold text-accent-2">{profile.location}</p>
        </div>
      </div>
      {profile.about.map((p, i) => (
        <p key={i} className={i === 0 ? "text-fg" : "text-muted"}>
          {p}
        </p>
      ))}
      <dl className="grid grid-cols-2 gap-2">
        {profile.stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-fg/5 p-3">
            <dt className="text-xs text-muted">{s.label}</dt>
            <dd className="font-display text-2xl font-bold text-accent">{s.value}</dd>
          </div>
        ))}
      </dl>
      <p className="rounded-2xl border border-line p-3 text-sm">
        <span className="font-semibold">{education.degree}</span>
        <br />
        <span className="text-muted">
          {education.school} · {education.period} · {education.grade}
        </span>
      </p>
      <ResumeLink className="flex items-center justify-center gap-2 rounded-xl border-2 border-accent px-4 py-2.5 font-display text-sm font-bold text-accent transition-colors hover:bg-accent hover:text-on-accent">
        <Download className="size-4" aria-hidden /> Download my résumé (PDF)
      </ResumeLink>
    </div>
  );
}
