export type DesignId = "minimal" | "futuristic" | "immersive" | "explore";
export type ColorMode = "light" | "dark";

export interface DesignMeta {
  id: DesignId;
  name: string;
  blurb: string;
}

export const designs: DesignMeta[] = [
  { id: "minimal", name: "Minimal", blurb: "Quiet, editorial, easy to read" },
  { id: "futuristic", name: "Futuristic", blurb: "Command-center HUD, keyboard first" },
  { id: "immersive", name: "Immersive", blurb: "3D scene and motion" },
  { id: "explore", name: "Explore", blurb: "Drive a tiny planet to find each section" },
];

export const DEFAULT_DESIGN: DesignId = "minimal";

export function isDesignId(value: unknown): value is DesignId {
  return designs.some((d) => d.id === value);
}

/** Keys shared with the no-flash script in index.html — keep in sync. */
export const STORAGE_KEYS = { design: "pf-design", mode: "pf-mode" } as const;
