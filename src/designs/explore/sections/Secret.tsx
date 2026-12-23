import { profile } from "../../../data/profile";

export function Secret() {
  return (
    <div className="space-y-3 text-center">
      <p className="text-4xl" aria-hidden>
        🚀
      </p>
      <p className="font-display text-lg font-bold">You found the launch pad!</p>
      <p className="text-sm text-muted">
        Most visitors never drive to the south pole. That kind of curiosity is exactly what I look for in a team — and
        what I bring to one.
      </p>
      <a href={`mailto:${profile.email}?subject=I found the rocket`} className="inline-block rounded-full bg-accent px-4 py-2 text-sm font-bold text-on-accent">
        Tell me you found it
      </a>
    </div>
  );
}
