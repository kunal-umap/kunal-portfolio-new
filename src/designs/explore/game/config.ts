import type { SectionId } from "../../../types/profile";

/** Everything tunable about the world lives here. Units are Three.js world units. */
export const PLANET_RADIUS = 30;

export const CAR = {
  maxSpeed: 15,
  boostSpeed: 23,
  reverseSpeed: 6,
  acceleration: 16,
  brakeForce: 30,
  drag: 0.9,
  steerRate: 1.9,
  radius: 0.9,
} as const;

/** How close (world units, measured along the surface) the car must be to "enter" a landmark. */
export const ZONE_RADIUS = 6.5;

export type ZoneId = SectionId | "secret";

export interface Landmark {
  id: ZoneId;
  title: string;
  subtitle: string;
  /** Latitude / longitude on the planet, degrees. Spawn is at the north pole (lat 90). */
  lat: number;
  lon: number;
  /** Collision radius of the building itself. */
  solidRadius: number;
  color: string;
}

export const landmarks: Landmark[] = [
  { id: "about", title: "Home", subtitle: "About me", lat: 38, lon: 0, solidRadius: 2.6, color: "#ff8f5a" },
  { id: "experience", title: "Career Towers", subtitle: "Experience", lat: 30, lon: 72, solidRadius: 3.2, color: "#5b8cff" },
  { id: "projects", title: "Workshop", subtitle: "Projects", lat: 40, lon: 144, solidRadius: 3, color: "#ffc23d" },
  { id: "skills", title: "Crystal Garden", subtitle: "Skills", lat: 28, lon: 216, solidRadius: 2.8, color: "#b07cff" },
  { id: "contact", title: "Lighthouse", subtitle: "Contact", lat: 36, lon: 288, solidRadius: 2.2, color: "#2ec4b6" },
  { id: "secret", title: "???", subtitle: "Secret", lat: -90, lon: 0, solidRadius: 1.6, color: "#ff5d73" },
];

export const sectionLandmarks = landmarks.filter((l): l is Landmark & { id: SectionId } => l.id !== "secret");

/** Day (light mode) and night (dark mode) palettes for the 3D world. */
export const worldPalettes = {
  light: {
    skyTop: "#5fb4ff",
    skyBottom: "#dff1ff",
    grass: "#7fcf6a",
    grassAlt: "#6bbd5a",
    road: "#f3e3c3",
    trunk: "#9a6b4a",
    leaves: ["#3fa55b", "#58b86a", "#2f8f4e"],
    rock: "#b8b2a7",
    sun: 2.6,
    ambient: 1.7,
    night: false,
  },
  dark: {
    skyTop: "#050816",
    skyBottom: "#1b2250",
    grass: "#3d8a5a",
    grassAlt: "#347a4e",
    road: "#5b5f78",
    trunk: "#5c4333",
    leaves: ["#1f5d3a", "#2b6e45", "#18502f"],
    rock: "#7d8296",
    sun: 1.1,
    ambient: 1.05,
    night: true,
  },
} as const;

export type WorldPalette = (typeof worldPalettes)[keyof typeof worldPalettes];

/** One colour per project (cycled): the floating shape on its Workshop pedestal and its badge in panels and the popup. */
export const PROJECT_COLORS = ["#ff6b6b", "#4dabf7", "#51cf66", "#ffa94d", "#b07cff"];
export const projectColor = (i: number) => PROJECT_COLORS[i % PROJECT_COLORS.length];
