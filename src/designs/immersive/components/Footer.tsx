import { profile } from "../../../data/profile";

export function Footer() {
  return (
    <footer className="mb-10 flex flex-wrap justify-between gap-2 border-t border-line pt-8 text-sm text-muted">
      <p>
        © {new Date().getFullYear()} {profile.name}
      </p>
      <a href="#top" className="hover:text-fg">
        Back to top ↑
      </a>
    </footer>
  );
}
