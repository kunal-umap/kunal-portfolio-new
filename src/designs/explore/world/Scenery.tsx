import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { PLANET_RADIUS, type WorldPalette } from "../game/config";
import { rocks, roads, trees, type SceneryItem } from "../game/layout";

const Y = new THREE.Vector3(0, 1, 0);

/** Build instance matrices for items standing upright on the planet, lifted by `lift`. */
function useInstanceMatrices(mesh: RefObject<THREE.InstancedMesh | null>, items: SceneryItem[], lift: number, scale: [number, number, number]) {
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const spin = new THREE.Quaternion();
    items.forEach((it, i) => {
      q.setFromUnitVectors(Y, it.normal);
      spin.setFromAxisAngle(Y, it.rotation);
      q.multiply(spin);
      const s = it.scale;
      m.compose(
        it.normal.clone().multiplyScalar(PLANET_RADIUS + lift * s),
        q,
        new THREE.Vector3(scale[0] * s, scale[1] * s, scale[2] * s),
      );
      mesh.current!.setMatrixAt(i, m);
    });
    mesh.current!.instanceMatrix.needsUpdate = true;
  }, [items, lift, mesh, scale]);
}

function Trees({ palette }: { palette: WorldPalette }) {
  const trunks = useRef<THREE.InstancedMesh>(null);
  const leaves = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(trunks, trees, 0.5, [1, 1, 1]);
  useInstanceMatrices(leaves, trees, 1.9, [1, 1, 1]);

  useLayoutEffect(() => {
    const c = new THREE.Color();
    trees.forEach((t, i) => leaves.current!.setColorAt(i, c.set(palette.leaves[t.variant])));
    leaves.current!.instanceColor!.needsUpdate = true;
  }, [palette]);

  return (
    <>
      <instancedMesh ref={trunks} args={[undefined, undefined, trees.length]}>
        <cylinderGeometry args={[0.16, 0.22, 1, 6]} />
        <meshLambertMaterial color={palette.trunk} flatShading />
      </instancedMesh>
      <instancedMesh ref={leaves} args={[undefined, undefined, trees.length]}>
        <coneGeometry args={[0.85, 2.2, 7]} />
        <meshLambertMaterial flatShading />
      </instancedMesh>
    </>
  );
}

function Rocks({ palette }: { palette: WorldPalette }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(mesh, rocks, 0.2, [0.8, 0.55, 0.7]);
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, rocks.length]}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshLambertMaterial color={palette.rock} flatShading />
    </instancedMesh>
  );
}

/** Street lamps every few metres along each road; bulbs glow at night. */
function Lamps({ palette }: { palette: WorldPalette }) {
  const poles = useRef<THREE.InstancedMesh>(null);
  const bulbs = useRef<THREE.InstancedMesh>(null);
  const spots = useMemo(() => {
    const out: SceneryItem[] = [];
    roads.forEach((path) => {
      for (let i = 6; i < path.length - 2; i += 8) {
        const p = path[i];
        const tangent = path[i + 1].clone().sub(path[i - 1]).normalize();
        const side = new THREE.Vector3().crossVectors(tangent, p).normalize();
        const sign = (i / 8) % 2 === 0 ? 1 : -1;
        const n = p.clone().addScaledVector(side, (sign * 1.9) / PLANET_RADIUS).normalize();
        out.push({ normal: n, scale: 1, variant: 0, rotation: 0 });
      }
    });
    return out;
  }, []);
  useInstanceMatrices(poles, spots, 0.9, [1, 1, 1]);
  useInstanceMatrices(bulbs, spots, 1.9, [1, 1, 1]);

  return (
    <>
      <instancedMesh ref={poles} args={[undefined, undefined, spots.length]}>
        <cylinderGeometry args={[0.05, 0.07, 1.8, 5]} />
        <meshLambertMaterial color="#3b3f52" />
      </instancedMesh>
      <instancedMesh ref={bulbs} args={[undefined, undefined, spots.length]}>
        <icosahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial color="#fff3c4" emissive="#ffd27a" emissiveIntensity={palette.night ? 3 : 0.2} />
      </instancedMesh>
    </>
  );
}

export function Scenery({ palette }: { palette: WorldPalette }) {
  return (
    <>
      <Trees palette={palette} />
      <Rocks palette={palette} />
      <Lamps palette={palette} />
    </>
  );
}
