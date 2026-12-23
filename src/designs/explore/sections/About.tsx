import { Download } from "lucide-react";
import { profile } from "../../../data/profile";
import { ResumeLink } from "../../../components/ResumeLink";

export function About() {
  const { education } = profile;
  return (
    <div className="space-y-5">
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
