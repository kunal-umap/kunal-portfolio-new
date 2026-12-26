import { useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { profile } from "../../../data/profile";
import { PLANET_RADIUS, landmarks, projectColor, type WorldPalette, type ZoneId } from "../game/config";
import { placedLandmarks, SPAWN } from "../game/layout";
import { surfaceQuaternion } from "../game/math";

interface BuildingProps {
  color: string;
  palette: WorldPalette;
  active: boolean;
}

/** Shared look: flat-shaded lambert for walls, emissive for anything that glows at night. */
const glow = (palette: WorldPalette, color = "#ffe7a3") => (
  <meshStandardMaterial color={color} emissive={color} emissiveIntensity={palette.night ? 1.6 : 0.15} />
);

function House({ color, palette }: BuildingProps) {
  return (
    <group>
      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[3, 2, 2.6]} />
        <meshLambertMaterial color="#fff1e6" flatShading />
      </mesh>
      <mesh position={[0, 2.75, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[2.4, 1.5, 4]} />
        <meshLambertMaterial color={color} flatShading />
      </mesh>
      <mesh position={[0.9, 3.1, -0.4]}>
        <boxGeometry args={[0.4, 1, 0.4]} />
        <meshLambertMaterial color="#8a5a44" />
      </mesh>
      <mesh position={[0, 0.55, 1.31]}>
        <boxGeometry args={[0.65, 1.1, 0.05]} />
        <meshLambertMaterial color="#7a4b35" />
      </mesh>
      {[-0.95, 0.95].map((x) => (
        <mesh key={x} position={[x, 1.25, 1.31]}>
          <boxGeometry args={[0.6, 0.5, 0.05]} />
          {glow(palette)}
        </mesh>
      ))}
    </group>
  );
}

function Towers({ color, palette }: BuildingProps) {
  const beacon = useRef<THREE.MeshStandardMaterial>(null!);
  useFrame(({ clock }) => {
    beacon.current.emissiveIntensity = Math.sin(clock.elapsedTime * 4) > 0 ? 3 : 0.2;
  });
  // Tallest in the middle = current role; one tower per company.
  const towers = [
    { x: -1.9, h: 3.6, shade: "#c9d6ff" },
    { x: 0, h: 7, shade: color },
    { x: 1.9, h: 4.8, shade: "#9fb5ff" },
  ];
  return (
    <group>
      {towers.map((t) => (
        <group key={t.x} position={[t.x, 0, 0]}>
          <mesh position={[0, t.h / 2, 0]}>
            <boxGeometry args={[1.6, t.h, 1.6]} />
            <meshLambertMaterial color={t.shade} flatShading />
          </mesh>
          {Array.from({ length: Math.floor(t.h / 0.9) - 1 }, (_, i) => (
            <mesh key={i} position={[0, 0.9 + i * 0.9, 0.81]}>
              <boxGeometry args={[1.2, 0.28, 0.03]} />
              {glow(palette, "#cfe3ff")}
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 7.8, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 1.6, 4]} />
        <meshLambertMaterial color="#444" />
      </mesh>
      <mesh position={[0, 8.6, 0]}>
        <sphereGeometry args={[0.14, 8, 8]} />
        <meshStandardMaterial ref={beacon} color="#ff3b3b" emissive="#ff3b3b" />
      </mesh>
    </group>
  );
}

/** Pedestal x-positions: 1.7 apart for up to three projects, squeezed to fit the hangar's frontage beyond that. */
const pedestalX = (() => {
  const n = profile.projects.length;
  const gap = n <= 3 ? 1.7 : 4.5 / (n - 1);
  return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * gap);
})();

/** A different floating shape per project, cycling. */
function ProjectShape({ index }: { index: number }) {
  switch (index % 4) {
    case 0:
      return <icosahedronGeometry args={[0.35, 0]} />;
    case 1:
      return <torusGeometry args={[0.3, 0.11, 8, 16]} />;
    case 2:
      return <boxGeometry args={[0.45, 0.45, 0.45]} />;
    default:
      return <octahedronGeometry args={[0.38, 0]} />;
  }
}

function Workshop({ color, palette }: BuildingProps) {
  const items = useRef<THREE.Group>(null!);
  useFrame((_, delta) => {
    items.current.children.forEach((c, i) => {
      c.rotation.y += delta * (0.6 + i * 0.2);
      c.position.y = 1.7 + Math.sin(performance.now() / 600 + i) * 0.15;
    });
  });
  return (
    <group>
      {/* Half-cylinder hangar */}
      <mesh position={[0, 0, -1]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[2, 2, 3.4, 12, 1, false, 0, Math.PI]} />
        <meshLambertMaterial color={color} flatShading side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.8, 0.72]}>
        <boxGeometry args={[1.6, 1.6, 0.05]} />
        {glow(palette, "#ffe9b0")}
      </mesh>
      {/* One pedestal per project, centred in front of the hangar */}
      {pedestalX.map((x) => (
        <mesh key={x} position={[x, 0.5, 2.2]}>
          <cylinderGeometry args={[0.35, 0.45, 1, 8]} />
          <meshLambertMaterial color="#e8e2d6" flatShading />
        </mesh>
      ))}
      <group ref={items}>
        {pedestalX.map((x, i) => (
          <mesh key={x} position={[x, 1.7, 2.2]}>
            <ProjectShape index={i} />
            <meshLambertMaterial color={projectColor(i)} flatShading />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function CrystalGarden({ palette }: BuildingProps) {
  const group = useRef<THREE.Group>(null!);
  const crystals = useMemo(
    () =>
      ["#b07cff", "#7c9bff", "#ff7ccf", "#5ce1e6", "#ffd166", "#9cff8f"].map((c, i) => {
        const a = (i / 6) * Math.PI * 2;
        return { color: c, x: Math.cos(a) * 1.8, z: Math.sin(a) * 1.8, h: 0.8 + (i % 3) * 0.35 };
      }),
    [],
  );
  useFrame(({ clock }) => {
    group.current.children.forEach((c, i) => {
      c.rotation.y = clock.elapsedTime * 0.5 + i;
      c.position.y = (c.userData.h as number) + Math.sin(clock.elapsedTime * 1.5 + i) * 0.12;
    });
  });
  return (
    <group ref={group}>
      <mesh userData={{ h: 1.8 }} position={[0, 1.8, 0]} scale={[0.9, 1.8, 0.9]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#d8c2ff" emissive="#b07cff" emissiveIntensity={palette.night ? 1.2 : 0.3} flatShading />
      </mesh>
      {crystals.map((c) => (
        <mesh key={c.color} userData={{ h: c.h }} position={[c.x, c.h, c.z]} scale={[0.4, c.h, 0.4]}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={c.color} emissive={c.color} emissiveIntensity={palette.night ? 0.9 : 0.2} flatShading />
        </mesh>
      ))}
    </group>
  );
}

function Lighthouse({ palette }: BuildingProps) {
  const beam = useRef<THREE.Group>(null!);
  useFrame((_, delta) => {
    beam.current.rotation.y += delta * 1.2;
  });
  return (
    <group>
      <mesh position={[0, 2.75, 0]}>
        <cylinderGeometry args={[0.7, 1.1, 5.5, 12]} />
        <meshLambertMaterial color="#ffffff" flatShading />
      </mesh>
      {[1.2, 2.8, 4.4].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[1.11 - y * 0.072, 1.13 - y * 0.072, 0.5, 12]} />
          <meshLambertMaterial color="#e63946" flatShading />
        </mesh>
      ))}
      <mesh position={[0, 6, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 0.9, 10]} />
        {glow(palette, "#fff6c2")}
      </mesh>
      <mesh position={[0, 6.75, 0]}>
        <coneGeometry args={[0.75, 0.7, 10]} />
        <meshLambertMaterial color="#e63946" flatShading />
      </mesh>
      <group ref={beam} position={[0, 6, 0]}>
        <mesh position={[3.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[1, 7, 16, 1, true]} />
          <meshBasicMaterial color="#fff1a8" transparent opacity={palette.night ? 0.28 : 0.1} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}

/** Easter egg: drive up to it and it launches. */
function Rocket({ active, palette }: BuildingProps) {
  const rocket = useRef<THREE.Group>(null!);
  const flame = useRef<THREE.Mesh>(null!);
  const launch = useRef(0);
  useFrame((_, delta) => {
    if (active && launch.current === 0) launch.current = 0.001;
    if (launch.current > 0) {
      launch.current += delta;
      const t = launch.current;
      // rise, pause out of sight, then land back on the pad
      const y = t < 4 ? t * t * 3 : t < 7 ? 48 : Math.max(0, 48 - (t - 7) * 16);
      rocket.current.position.y = y;
      flame.current.visible = t < 4 || (t > 7 && y > 0);
      flame.current.scale.y = 1 + Math.random() * 0.5;
      if (t > 7 && y === 0 && !active) launch.current = 0;
    } else {
      flame.current.visible = false;
    }
  });
  return (
    <group>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[1.6, 1.8, 0.2, 10]} />
        <meshLambertMaterial color="#555a6e" flatShading />
      </mesh>
      <group ref={rocket}>
        <mesh position={[0, 1.8, 0]}>
          <cylinderGeometry args={[0.45, 0.55, 2.6, 10]} />
          <meshLambertMaterial color="#f1f3f5" flatShading />
        </mesh>
        <mesh position={[0, 3.5, 0]}>
          <coneGeometry args={[0.45, 0.9, 10]} />
          <meshLambertMaterial color="#ff5d73" flatShading />
        </mesh>
        <mesh position={[0, 2.2, 0.46]}>
          <circleGeometry args={[0.18, 12]} />
          {glow(palette, "#9ad1ff")}
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[Math.sin((i * Math.PI * 2) / 3) * 0.55, 0.75, Math.cos((i * Math.PI * 2) / 3) * 0.55]} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
            <boxGeometry args={[0.08, 0.9, 0.6]} />
            <meshLambertMaterial color="#ff5d73" flatShading />
          </mesh>
        ))}
        <mesh ref={flame} position={[0, 0.1, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.35, 1.4, 8]} />
          <meshBasicMaterial color="#ffb347" />
        </mesh>
      </group>
    </group>
  );
}

const buildings: Record<ZoneId, (p: BuildingProps) => ReactNode> = {
  about: House,
  experience: Towers,
  projects: Workshop,
  skills: CrystalGarden,
  contact: Lighthouse,
  secret: Rocket,
};

const labelHeights: Record<ZoneId, number> = { about: 4.4, experience: 9.4, projects: 3.2, skills: 4.6, contact: 8, secret: 5 };

/** Floating HTML label that hides when its landmark is on the far side of the planet. */
function Label({ normal, height, title, subtitle, color }: { normal: THREE.Vector3; height: number; title: string; subtitle: string; color: string }) {
  const el = useRef<HTMLDivElement>(null);
  useFrame(({ camera }) => {
    if (!el.current) return;
    const facing = camera.position.clone().normalize().dot(normal);
    el.current.style.opacity = facing > 0.55 ? "1" : "0";
  });
  return (
    <Html position={[0, height, 0]} center zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
      <div ref={el} className="whitespace-nowrap text-center transition-opacity duration-300">
        <div className="rounded-full px-3 py-1 font-display text-sm font-semibold text-white shadow-lg" style={{ background: color }}>
          {title}
        </div>
        <div className="mx-auto mt-1 w-fit rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-white">{subtitle}</div>
      </div>
    </Html>
  );
}

export function Landmarks({ palette, activeZone }: { palette: WorldPalette; activeZone: ZoneId | null }) {
  return (
    <>
      {placedLandmarks.map((l) => {
        const meta = landmarks.find((m) => m.id === l.id)!;
        const Building = buildings[l.id];
        const q = surfaceQuaternion(l.normal, SPAWN);
        return (
          <group key={l.id} position={l.normal.clone().multiplyScalar(PLANET_RADIUS)} quaternion={q}>
            <Building color={meta.color} palette={palette} active={activeZone === l.id} />
            {l.id !== "secret" && <Label normal={l.normal} height={labelHeights[l.id]} title={meta.title} subtitle={meta.subtitle} color={meta.color} />}
          </group>
        );
      })}
    </>
  );
}
