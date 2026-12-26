export interface Stat {
  value: string;
  label: string;
}

export interface Role {
  company: string;
  /** Short label for tight spaces (mobile tabs). */
  companyShort: string;
  role: string;
  period: string;
  /** Short form used where space is tight, e.g. "2025 — now". */
  years: string;
  location: string;
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface ProjectImage {
  src: string;
  /** Short caption, also used as the alt text. */
  caption: string;
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  highlights: string[];
  stack: string[];
  /** Screenshot / cover image (any aspect ratio; shown cropped to ~16:10). */
  image: string;
  /** Longer write-up shown in the project popup. */
  description: string;
  /** Extra screenshots for the popup gallery (the cover image is always shown first). */
  gallery: ProjectImage[];
  /** Leave empty to hide the link. */
  repoUrl: string;
  liveUrl: string;
}

export interface SkillGroup {
  name: string;
  items: string[];
}

export interface Education {
  school: string;
  degree: string;
  period: string;
  grade: string;
}

export interface Profile {
  name: string;
  shortName: string;
  initials: string;
  /** Portrait URL (square works best). */
  photo: string;
  /** Same portrait with the background removed (transparent PNG/WebP), for designs that place you on their own backdrop. */
  photoCutout: string;
  role: string;
  location: string;
  timezone: string;
  email: string;
  phone: string;
  availability: string;
  headline: string;
  /** Part of the headline some designs emphasise. Must appear verbatim in `headline`. */
  headlineEmphasis: string;
  intro: string;
  about: string[];
  stats: Stat[];
  socials: { label: string; url: string }[];
  experience: Role[];
  projects: Project[];
  skills: SkillGroup[];
  education: Education;
}

export type SectionId = "about" | "experience" | "projects" | "skills" | "contact";
