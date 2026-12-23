import { profile } from "./profile";

/**
 * The résumé is whatever single PDF sits in `src/assets/resume/`.
 *
 * - No PDF there → `resume` is null and every download button hides itself.
 * - Vite fingerprints the file, so replacing it busts visitors' caches automatically.
 * - Visitors always get a tidy file name, whatever the PDF is called on disk.
 */
const files = import.meta.glob<string>("../assets/resume/*.pdf", { eager: true, query: "?url", import: "default" });
const paths = Object.keys(files).sort();

if (import.meta.env.DEV && paths.length > 1) {
  console.warn(`[resume] Found ${paths.length} PDFs in src/assets/resume — using ${paths[0]}. Keep just one.`);
}

export const resume = paths.length
  ? { url: files[paths[0]], fileName: `${profile.name.replace(/\s+/g, "-")}-Resume.pdf` }
  : null;

/** Trigger the download from code (e.g. a command-palette action). */
export function downloadResume() {
  if (!resume) return;
  const a = document.createElement("a");
  a.href = resume.url;
  a.download = resume.fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
