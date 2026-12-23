import * as THREE from "three";
import { landmarks, PLANET_RADIUS, ZONE_RADIUS, type ZoneId } from "./config";
import { latLonToUnit, randomUnit, seededRandom, surfaceDistance } from "./math";

export const SPAWN = new THREE.Vector3(0, 1, 0);
export const PLAZA_RADIUS = 5;

export interface PlacedLandmark {
  id: ZoneId;
  normal: THREE.Vector3;
  solidRadius: number;
}

export interface Obstacle {
  normal: THREE.Vector3;
  radius: number;
}

export interface SceneryItem {
  normal: THREE.Vector3;
  scale: number;
  variant: number;
  rotation: number;
}

export const placedLandmarks: PlacedLandmark[] = landmarks.map((l) => ({
  id: l.id,
  normal: latLonToUnit(l.lat, l.lon),
  solidRadius: l.solidRadius,
}));

/** Great-circle road from the spawn plaza to just in front of each section's building. */
export const roads: THREE.Vector3[][] = placedLandmarks
  .filter((l) => l.id !== "secret")
  .map((l) => {
    const total = surfaceDistance(SPAWN, l.normal);
    const end = (total - l.solidRadius - 0.8) / total;
    const steps = 48;
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * end;
      points.push(SPAWN.clone().lerp(l.normal, t).normalize());
    }
    // lerp+normalize is close enough to slerp at these angles and keeps the code short
    return points;
  });

const roadSamples = roads.flat();

function isClear(n: THREE.Vector3, placed: SceneryItem[], minSpacing: number) {
  if (surfaceDistance(n, SPAWN) < PLAZA_RADIUS + 3) return false;
  if (placedLandmarks.some((l) => surfaceDistance(n, l.normal) < ZONE_RADIUS + 2.5)) return false;
  if (roadSamples.some((r) => surfaceDistance(n, r) < 2.6)) return false;
  if (placed.some((p) => surfaceDistance(n, p.normal) < minSpacing)) return false;
  return true;
}

function scatter(count: number, seed: number, minSpacing: number, avoid: SceneryItem[] = []) {
  const rand = seededRandom(seed);
  const items: SceneryItem[] = [];
  let guard = 0;
  while (items.length < count && guard++ < count * 40) {
    const n = randomUnit(rand);
    if (!isClear(n, [...avoid, ...items], minSpacing)) continue;
    items.push({ normal: n, scale: 0.75 + rand() * 0.6, variant: Math.floor(rand() * 3), rotation: rand() * Math.PI * 2 });
  }
  return items;
}

export const trees = scatter(95, 7, 2.2);
export const rocks = scatter(28, 19, 2.4, trees);

/** Everything the car can bump into. */
export const obstacles: Obstacle[] = [
  ...placedLandmarks.map((l) => ({ normal: l.normal, radius: l.solidRadius })),
  ...trees.map((t) => ({ normal: t.normal, radius: 0.45 * t.scale })),
  ...rocks.map((r) => ({ normal: r.normal, radius: 0.75 * r.scale })),
];

export const SURFACE = PLANET_RADIUS;
