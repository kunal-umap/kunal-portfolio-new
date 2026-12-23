import { useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PLANET_RADIUS, ZONE_RADIUS, landmarks, type WorldPalette } from "../game/config";
import { seededRandom } from "../game/math";
import { PLAZA_RADIUS, placedLandmarks, roads, SPAWN } from "../game/layout";

const Y = new THREE.Vector3(0, 1, 0);

/** Low-poly ground: flat-shaded icosphere with two alternating greens per face. */
function Ground({ palette }: { palette: WorldPalette }) {
  const geometry = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(PLANET_RADIUS, 7);
    const rand = seededRandom(11);
    const a = new THREE.Color(palette.grass);
    const b = new THREE.Color(palette.grassAlt);
    const colors = new Float32Array(g.attributes.position.count * 3);
    for (let f = 0; f < g.attributes.position.count; f += 3) {
      const c = a.clone().lerp(b, rand());
      for (let v = 0; v < 3; v++) c.toArray(colors, (f + v) * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  }, [palette]);

  return (
    <mesh geometry={geometry}>
      <meshLambertMaterial vertexColors flatShading />
    </mesh>
  );
}

/** Ribbon following each road's great-circle path, lifted slightly above the ground. */
function Roads({ palette }: { palette: WorldPalette }) {
  const geometry = useMemo(() => {
    const width = 1.25;
    const positions: number[] = [];
    const indices: number[] = [];
    let base = 0;
    for (const path of roads) {
      path.forEach((p, i) => {
        const next = path[Math.min(i + 1, path.length - 1)];
        const prev = path[Math.max(i - 1, 0)];
        const tangent = next.clone().sub(prev).normalize();
        const side = new THREE.Vector3().crossVectors(tangent, p).normalize().multiplyScalar(width);
        const centre = p.clone().multiplyScalar(PLANET_RADIUS + 0.04);
        positions.push(...centre.clone().add(side).toArray(), ...centre.clone().sub(side).toArray());
        if (i < path.length - 1) {
          const a = base + i * 2;
          indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      });
      base += path.length * 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <mesh geometry={geometry}>
      <meshLambertMaterial color={palette.road} side={THREE.DoubleSide} />
    </mesh>
  );
}

/** A spherical-cap band lying on the surface around `normal` — used for the plaza and zone rings. */
function SurfaceBand({ normal, inner, outer, children }: { normal: THREE.Vector3; inner: number; outer: number; children: ReactNode }) {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(Y, normal), [normal]);
  return (
    <mesh quaternion={q}>
      <sphereGeometry args={[PLANET_RADIUS + 0.06, 48, 1, 0, Math.PI * 2, inner / PLANET_RADIUS, (outer - inner) / PLANET_RADIUS]} />
      {children}
    </mesh>
  );
}

function ZoneRings() {
  const materials = useRef<THREE.MeshBasicMaterial[]>([]);
  useFrame(({ clock }) => {
    const o = 0.45 + Math.sin(clock.elapsedTime * 2.5) * 0.2;
    materials.current.forEach((m) => m && (m.opacity = o));
  });
  return (
    <>
      {placedLandmarks
        .filter((l) => l.id !== "secret")
        .map((l, i) => (
          <SurfaceBand key={l.id} normal={l.normal} inner={ZONE_RADIUS - 0.45} outer={ZONE_RADIUS}>
            <meshBasicMaterial
              ref={(m) => {
                if (m) materials.current[i] = m;
              }}
              color={landmarks.find((x) => x.id === l.id)!.color}
              transparent
              depthWrite={false}
            />
          </SurfaceBand>
        ))}
    </>
  );
}

export function Planet({ palette }: { palette: WorldPalette }) {
  return (
    <>
      <Ground palette={palette} />
      <Roads palette={palette} />
      <SurfaceBand normal={SPAWN} inner={0} outer={PLAZA_RADIUS}>
        <meshLambertMaterial color={palette.road} />
      </SurfaceBand>
      <ZoneRings />
    </>
  );
}
