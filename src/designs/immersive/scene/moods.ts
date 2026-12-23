/**
 * Colour moods the orb cycles through when clicked. Kept free of Three.js imports so UI
 * components (like the hero hint) can use it without pulling in the 3D bundle.
 */
export const orbMoods = [
  { name: "Violet", dark: { core: "#7c3aed", glow: "#f472b6" }, light: { core: "#a78bfa", glow: "#f9a8d4" } },
  { name: "Ember", dark: { core: "#ea580c", glow: "#facc15" }, light: { core: "#fb923c", glow: "#fde047" } },
  { name: "Ocean", dark: { core: "#0891b2", glow: "#34d399" }, light: { core: "#22d3ee", glow: "#6ee7b7" } },
] as const;

/** Fired on window whenever the orb changes mood; detail = the new mood's name. */
export const ORB_MOOD_EVENT = "orb:mood";
