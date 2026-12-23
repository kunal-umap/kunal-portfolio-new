/**
 * Scroll to a section explicitly instead of relying on the browser's anchor jump, which is
 * unreliable while a menu that contains the link is animating closed. Keeps the URL hash
 * in sync so links stay shareable.
 */
export function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Wait a frame so a closing menu doesn't fight the scroll.
  requestAnimationFrame(() => {
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
  });
}
