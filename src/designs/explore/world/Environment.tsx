import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PLANET_RADIUS, type WorldPalette } from "../game/config";
import { randomUnit, seededRandom } from "../game/math";

/**
 * Gradient sky, a sun that follows the player (so wherever you drive it's "daytime"
 * on your side of the planet), stars at night and a few drifting clouds by day.
 */
export function Environment({ palette }: { palette: WorldPalette }) {
  const sun = useRef<THREE.DirectionalLight>(null!);
  const skyMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTop: { value: new THREE.Color(palette.skyTop) },
          uBottom: { value: new THREE.Color(palette.skyBottom) },
          uUp: { value: new THREE.Vector3(0, 1, 0) },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uTop; uniform vec3 uBottom; uniform vec3 uUp;
          varying vec3 vDir;
          void main() {
            float h = clamp(dot(normalize(vDir), uUp) * 0.5 + 0.5, 0.0, 1.0);
            gl_FragColor = vec4(mix(uBottom, uTop, smoothstep(0.35, 1.0, h)), 1.0);
          }`,
      }),
    [palette],
  );

  useFrame(({ camera }) => {
    // Sky gradient and sunlight are relative to where the player is standing.
    (skyMaterial.uniforms.uUp.value as THREE.Vector3).copy(camera.up);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    sun.current.position.copy(camera.up).multiplyScalar(60).addScaledVector(right, 25);
  });

  return (
    <>
      <mesh material={skyMaterial}>
        <sphereGeometry args={[160, 32, 16]} />
      </mesh>
      <hemisphereLight args={[palette.skyBottom, palette.grass, palette.ambient]} />
      <directionalLight ref={sun} intensity={palette.sun} color={palette.night ? "#9fb4ff" : "#fff4e0"} />
      {palette.night ? <Stars /> : <Clouds />}
    </>
  );
}

function Stars() {
  const geometry = useMemo(() => {
    const rand = seededRandom(42);
    const pts = new Float32Array(700 * 3);
    for (let i = 0; i < 700; i++) randomUnit(rand).multiplyScalar(140).toArray(pts, i * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    return g;
  }, []);
  return (
    <points geometry={geometry}>
      <pointsMaterial size={0.9} color="#dfe6ff" sizeAttenuation={false} transparent opacity={0.9} depthWrite={false} />
    </points>
  );
}

function Clouds() {
  const group = useRef<THREE.Group>(null!);
  const clouds = useMemo(() => {
    const rand = seededRandom(3);
    return Array.from({ length: 9 }, () => ({
      position: randomUnit(rand).multiplyScalar(PLANET_RADIUS + 9 + rand() * 5),
      puffs: Array.from({ length: 3 + Math.floor(rand() * 3) }, (_, i) => ({
        offset: new THREE.Vector3(i * 1.3 - 1.5, rand() * 0.6, rand() * 0.8),
        size: 0.9 + rand() * 0.8,
      })),
    }));
  }, []);

  useFrame((_, delta) => {
    group.current.rotation.y += delta * 0.01;
  });

  return (
    <group ref={group}>
      {clouds.map((c, i) => (
        <group key={i} position={c.position} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), c.position.clone().normalize())}>
          {c.puffs.map((p, j) => (
            <mesh key={j} position={p.offset} scale={p.size}>
              <icosahedronGeometry args={[1, 1]} />
              <meshLambertMaterial color="#ffffff" flatShading />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
