import { profile } from "../../../data/profile";

export function Footer() {
  return (
    <footer className="mb-10 flex flex-wrap justify-between gap-2 border-t border-line pt-6 font-mono text-[11px] uppercase tracking-widest text-muted">
      <span>
        © {new Date().getFullYear()} {profile.name}
      </span>
      <span>built with react · spring boot</span>
    </footer>
  );
}
