import { useLayoutEffect, useMemo, type MutableRefObject } from "react";
import * as THREE from "three";

/**
 * Procedural hatchback: no model files, ~60 small meshes sharing 9 materials.
 * Car space: +z forward, +y up, +x to the car's left. Ground is y = 0.
 */

export const WHEEL_RADIUS = 0.28;
const WHEEL_WIDTH = 0.22;
const BODY_WIDTH = 1.06; // before bevel; bevel adds ~0.08 in total
const LIFT = 0.06; // ground clearance added to the whole profile
const BELT = 0.76; // where paint meets glass
const ROOF = 1.12;
const AXLE_Z = 0.72;
const TRACK = 0.55; // wheel centre distance from the middle, sideways

/** Handles the physics loop uses to animate the model without re-rendering it. */
export interface CarRig {
  body: THREE.Group | null;
  /** Front-left, front-right: rotate around y to steer. */
  steer: (THREE.Group | null)[];
  /** All four wheels: rotate around x to roll. Separate from steering on purpose. */
  spin: (THREE.Group | null)[];
  brakeLights: THREE.MeshStandardMaterial | null;
  reverseLights: THREE.MeshStandardMaterial | null;
}

export function createCarRig(): CarRig {
  return { body: null, steer: [], spin: [], brakeLights: null, reverseLights: null };
}

/** Side silhouette with real wheel arches cut out, extruded across the car's width. */
function useBodyGeometry() {
  return useMemo(() => {
    const y = (v: number) => v + LIFT;
    const arch = WHEEL_RADIUS + 0.05;
    const s = new THREE.Shape();
    s.moveTo(-1.1, y(0.22));
    s.lineTo(-AXLE_Z - arch, y(0.22));
    s.absarc(-AXLE_Z, WHEEL_RADIUS, arch, Math.PI, 0, true); // rear wheel arch
    s.lineTo(AXLE_Z - arch, y(0.22));
    s.absarc(AXLE_Z, WHEEL_RADIUS, arch, Math.PI, 0, true); // front wheel arch
    s.lineTo(1.08, y(0.22));
    s.quadraticCurveTo(1.17, y(0.26), 1.16, y(0.4)); // front bumper
    s.lineTo(1.13, y(0.52));
    s.quadraticCurveTo(1.09, y(0.6), 0.92, y(0.63)); // nose into hood
    s.lineTo(0.42, BELT - 0.02); // hood rises to the windscreen base
    s.lineTo(-0.8, BELT); // beltline
    s.quadraticCurveTo(-1.06, BELT - 0.02, -1.12, y(0.56)); // tailgate
    s.lineTo(-1.15, y(0.3));
    s.quadraticCurveTo(-1.14, y(0.22), -1.1, y(0.22));

    const g = new THREE.ExtrudeGeometry(s, {
      depth: BODY_WIDTH,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 3,
      curveSegments: 14,
    });
    // Shape x → car length (z), extrusion → width (x), centred on the car.
    g.rotateY(-Math.PI / 2);
    g.translate(BODY_WIDTH / 2, 0, 0);
    g.computeVertexNormals();
    return g;
  }, []);
}

/** Glass "greenhouse": a trapezoid with a raked windscreen and rear window. */
function useCabinGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.82, BELT - 0.01);
    s.lineTo(0.4, BELT - 0.01);
    s.lineTo(-0.02, ROOF); // windscreen rake
    s.lineTo(-0.66, ROOF);
    s.lineTo(-0.82, BELT - 0.01); // rear window
    const width = BODY_WIDTH - 0.12;
    const g = new THREE.ExtrudeGeometry(s, { depth: width, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
    g.rotateY(-Math.PI / 2);
    g.translate(width / 2, 0, 0);
    return g;
  }, []);
}

function useMaterials(accent: string, night: boolean) {
  return useMemo(
    () => ({
      paint: new THREE.MeshStandardMaterial({ color: accent, metalness: 0.15, roughness: 0.32, emissive: accent, emissiveIntensity: night ? 0.22 : 0 }),
      glass: new THREE.MeshStandardMaterial({ color: "#2f4860", metalness: 0.1, roughness: 0.05 }),
      trim: new THREE.MeshStandardMaterial({ color: "#24262d", roughness: 0.7 }),
      chrome: new THREE.MeshStandardMaterial({ color: "#d9dde3", metalness: 0.6, roughness: 0.25 }),
      rubber: new THREE.MeshStandardMaterial({ color: "#17181b", roughness: 0.95, flatShading: true }),
      rim: new THREE.MeshStandardMaterial({ color: "#c3c8d0", metalness: 0.45, roughness: 0.3 }),
      caliper: new THREE.MeshStandardMaterial({ color: "#d62828", roughness: 0.5 }),
      plate: new THREE.MeshStandardMaterial({ color: "#f4f1e8", roughness: 0.6 }),
      headlight: new THREE.MeshStandardMaterial({ color: "#fffbe6", emissive: "#fff3b0", emissiveIntensity: night ? 3 : 0.5 }),
      brake: new THREE.MeshStandardMaterial({ color: "#b3151f", emissive: "#ff2020", emissiveIntensity: 0.4 }),
      reverse: new THREE.MeshStandardMaterial({ color: "#e9eef5", emissive: "#ffffff", emissiveIntensity: 0 }),
    }),
    [accent, night],
  );
}

/** Soft radial contact shadow, drawn once into a tiny canvas. */
function useShadowTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d")!;
    const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
    grad.addColorStop(0, "rgba(0,0,0,0.55)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }, []);
}

/** A thin painted bar between two points in the (z, y) side plane — used for roof pillars. */
function Pillar({ from, to, x, material }: { from: [number, number]; to: [number, number]; x: number; material: THREE.Material }) {
  const dz = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dz, dy);
  return (
    <mesh position={[x, (from[1] + to[1]) / 2, (from[0] + to[0]) / 2]} rotation={[Math.atan2(dz, dy), 0, 0]} material={material}>
      <boxGeometry args={[0.05, length, 0.07]} />
    </mesh>
  );
}

function Wheel({ index, position, side, m, rig }: { index: number; position: [number, number, number]; side: 1 | -1; m: ReturnType<typeof useMaterials>; rig: MutableRefObject<CarRig> }) {
  const outer = (side * WHEEL_WIDTH) / 2; // face of the wheel pointing away from the car
  return (
    <group position={position}>
      {/* Steering group: turns around y only. */}
      <group
        ref={(g) => {
          if (index < 2) rig.current.steer[index] = g;
        }}
      >
        {/* Brake caliper doesn't roll — makes the spinning rim easy to read. */}
        <mesh position={[outer * 0.55, 0.1, -0.09]} material={m.caliper}>
          <boxGeometry args={[0.05, 0.12, 0.1]} />
        </mesh>
        {/* Spin group: rolls around x only. */}
        <group
          ref={(g) => {
            rig.current.spin[index] = g;
          }}
        >
          <mesh rotation={[0, 0, Math.PI / 2]} material={m.rubber}>
            <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, WHEEL_WIDTH, 20]} />
          </mesh>
          <mesh position={[outer + side * 0.005, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={m.rim}>
            <cylinderGeometry args={[0.18, 0.18, 0.02, 20]} />
          </mesh>
          {Array.from({ length: 5 }, (_, k) => (
            <mesh key={k} position={[outer + side * 0.018, 0, 0]} rotation={[(k / 5) * Math.PI * 2, 0, 0]} material={m.trim}>
              <boxGeometry args={[0.012, 0.3, 0.045]} />
            </mesh>
          ))}
          <mesh position={[outer + side * 0.026, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={m.chrome}>
            <cylinderGeometry args={[0.045, 0.045, 0.02, 10]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function CarModel({ accent, night, rig }: { accent: string; night: boolean; rig: MutableRefObject<CarRig> }) {
  const body = useBodyGeometry();
  const cabin = useCabinGeometry();
  const m = useMaterials(accent, night);
  const shadow = useShadowTexture();
  const half = BODY_WIDTH / 2 + 0.035;

  useLayoutEffect(() => {
    rig.current.brakeLights = m.brake;
    rig.current.reverseLights = m.reverse;
  }, [m, rig]);

  return (
    <group>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.7, 2.9, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>

      <group
        ref={(g) => {
          rig.current.body = g;
        }}
      >
        <mesh geometry={body} material={m.paint} />
        <mesh geometry={cabin} material={m.glass} />

        {/* Roof panel and pillars */}
        <mesh position={[0, ROOF + 0.025, -0.34]} material={m.paint}>
          <boxGeometry args={[BODY_WIDTH - 0.08, 0.04, 0.64]} />
        </mesh>
        {[1, -1].map((sd) => (
          <group key={sd}>
            <Pillar from={[0.38, BELT + 0.02]} to={[0.0, ROOF - 0.01]} x={sd * (half - 0.07)} material={m.paint} />
            <mesh position={[sd * (half - 0.07), (BELT + ROOF) / 2, -0.27]} material={m.paint}>
              <boxGeometry args={[0.05, ROOF - BELT, 0.08]} />
            </mesh>
            <Pillar from={[-0.82, BELT]} to={[-0.66, ROOF + 0.01]} x={sd * (half - 0.07)} material={m.paint} />
            {/* Side mirror on a short stalk */}
            <mesh position={[sd * (half + 0.07), BELT + 0.05, 0.36]} material={m.paint}>
              <boxGeometry args={[0.12, 0.08, 0.09]} />
            </mesh>
            <mesh position={[sd * (half + 0.131), BELT + 0.05, 0.355]} material={m.glass}>
              <boxGeometry args={[0.005, 0.06, 0.07]} />
            </mesh>
            {/* Side skirt between the wheels */}
            <mesh position={[sd * (half - 0.01), LIFT + 0.25, 0]} material={m.trim}>
              <boxGeometry args={[0.04, 0.07, 2 * AXLE_Z - 2 * (WHEEL_RADIUS + 0.06)]} />
            </mesh>
            {/* Door handle */}
            <mesh position={[sd * (half + 0.005), BELT - 0.08, -0.08]} material={m.chrome}>
              <boxGeometry args={[0.02, 0.025, 0.12]} />
            </mesh>
          </group>
        ))}

        {/* Front: bumper, grille, headlights, plate */}
        <mesh position={[0, LIFT + 0.29, 1.16]} material={m.trim}>
          <boxGeometry args={[BODY_WIDTH + 0.04, 0.12, 0.1]} />
        </mesh>
        <mesh position={[0, LIFT + 0.46, 1.17]} material={m.trim}>
          <boxGeometry args={[0.46, 0.1, 0.03]} />
        </mesh>
        <mesh position={[0, LIFT + 0.46, 1.187]} material={m.chrome}>
          <boxGeometry args={[0.46, 0.015, 0.01]} />
        </mesh>
        {[1, -1].map((sd) => (
          <mesh key={sd} position={[sd * 0.37, LIFT + 0.5, 1.15]} material={m.headlight}>
            <boxGeometry args={[0.22, 0.08, 0.04]} />
          </mesh>
        ))}
        <mesh position={[0, LIFT + 0.29, 1.215]} material={m.plate}>
          <boxGeometry args={[0.3, 0.08, 0.01]} />
        </mesh>

        {/* Rear: bumper, tail + reverse lights, plate, exhaust */}
        <mesh position={[0, LIFT + 0.3, -1.16]} material={m.trim}>
          <boxGeometry args={[BODY_WIDTH + 0.04, 0.12, 0.1]} />
        </mesh>
        {[1, -1].map((sd) => (
          <group key={sd}>
            <mesh position={[sd * 0.38, LIFT + 0.55, -1.16]} material={m.brake}>
              <boxGeometry args={[0.24, 0.08, 0.04]} />
            </mesh>
            <mesh position={[sd * 0.2, LIFT + 0.55, -1.165]} material={m.reverse}>
              <boxGeometry args={[0.08, 0.06, 0.03]} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, LIFT + 0.44, -1.175]} material={m.plate}>
          <boxGeometry args={[0.3, 0.08, 0.01]} />
        </mesh>
        <mesh position={[-0.32, LIFT + 0.2, -1.17]} rotation={[Math.PI / 2, 0, 0]} material={m.chrome}>
          <cylinderGeometry args={[0.03, 0.03, 0.1, 8]} />
        </mesh>
      </group>

      <Wheel index={0} position={[TRACK, WHEEL_RADIUS, AXLE_Z]} side={1} m={m} rig={rig} />
      <Wheel index={1} position={[-TRACK, WHEEL_RADIUS, AXLE_Z]} side={-1} m={m} rig={rig} />
      <Wheel index={2} position={[TRACK, WHEEL_RADIUS, -AXLE_Z]} side={1} m={m} rig={rig} />
      <Wheel index={3} position={[-TRACK, WHEEL_RADIUS, -AXLE_Z]} side={-1} m={m} rig={rig} />
    </group>
  );
}
