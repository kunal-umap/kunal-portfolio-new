import * as THREE from "three";
import { PLANET_RADIUS } from "./config";

const UP = new THREE.Vector3(0, 1, 0);

/** Unit vector for a latitude/longitude in degrees. */
export function latLonToUnit(lat: number, lon: number) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon);
  return new THREE.Vector3(Math.sin(phi) * Math.sin(theta), Math.cos(phi), Math.sin(phi) * Math.cos(theta)).normalize();
}

/** Distance between two unit vectors measured along the planet surface. */
export function surfaceDistance(a: THREE.Vector3, b: THREE.Vector3) {
  return PLANET_RADIUS * Math.acos(THREE.MathUtils.clamp(a.dot(b), -1, 1));
}

/** Quaternion that stands an object upright on the planet at `normal`, facing toward `towards` (another unit vector). */
export function surfaceQuaternion(normal: THREE.Vector3, towards?: THREE.Vector3) {
  const up = normal.clone().normalize();
  let forward = towards ? towards.clone().sub(up.clone().multiplyScalar(towards.dot(up))) : new THREE.Vector3();
  if (forward.lengthSq() < 1e-6) {
    // Pick any tangent when there's no meaningful direction (e.g. at the poles).
    forward = Math.abs(up.y) > 0.99 ? new THREE.Vector3(0, 0, 1) : UP.clone().sub(up.clone().multiplyScalar(up.y));
  }
  forward.normalize();
  const right = new THREE.Vector3().crossVectors(up, forward).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, forward));
}

/** Small deterministic PRNG so the scenery is identical on every visit (and for collision). */
export function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Random unit vector, uniformly distributed on the sphere. */
export function randomUnit(rand: () => number) {
  const u = rand() * 2 - 1;
  const theta = rand() * Math.PI * 2;
  const r = Math.sqrt(1 - u * u);
  return new THREE.Vector3(r * Math.cos(theta), u, r * Math.sin(theta));
}
