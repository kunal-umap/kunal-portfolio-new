import type { ReactNode } from "react";
import type { Project, ProjectImage } from "../../types/profile";

/** Everything a design's popup pieces need: the current project, the image being shown, and navigation. */
export interface ModalContext {
  projects: Project[];
  /** Index of the project being shown. */
  index: number;
  project: Project;
  /** Cover image first, then the project's gallery. */
  images: ProjectImage[];
  /** Index of the image being shown. */
  image: number;
  setImage: (i: number) => void;
  stepImage: (delta: number) => void;
  pick: (i: number) => void;
  prev: () => void;
  next: () => void;
  onClose: () => void;
}

export interface ModalTheme {
  /** Classes for the popup panel itself. */
  panel: string;
  /** Optional decoration painted behind the content (glows, grids…). */
  decor?: ReactNode;
  Header: (ctx: ModalContext) => ReactNode;
  Gallery: (ctx: ModalContext) => ReactNode;
  Details: (ctx: ModalContext) => ReactNode;
  Footer: (ctx: ModalContext) => ReactNode;
}

export const TITLE_ID = "project-modal-title";

export const pad = (n: number) => String(n).padStart(2, "0");
