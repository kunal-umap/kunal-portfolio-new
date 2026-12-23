import { Component, Suspense, useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import type { ColorMode } from "../../../config/designs";
import { ORB_MOOD_EVENT, orbMoods } from "./moods";

const palettes = {
  dark: { glow: "#f472b6", wire: "#38bdf8", sparkle: "#c4b5fd", emissive: 0.35 },
  light: { glow: "#f9a8d4", wire: "#7c3aed", sparkle: "#7c3aed", emissive: 0.08 },
} as const;

/** Scroll progress 0..1 read straight from the window — no React state, no re-renders. */
function scrollProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? window.scrollY / max : 0;
}

/** Only the hero's empty space should react — never links, buttons, forms or later sections. */
function canInteract(target: EventTarget | null) {
  return target instanceof Element && !!target.closest("#top") && !target.closest("a, button, input, textarea, label");
}

function Core({ mode, animate }: { mode: ColorMode; animate: boolean }) {
  const mesh = useRef<THREE.Mesh>(null!);
  const material = useRef<ComponentRef<typeof MeshDistortMaterial>>(null!);
  const [moodIndex, setMoodIndex] = useState(0);
  const hovered = useRef(false);
  const pulse = useRef(0);
  const p = palettes[mode];
  const mood = orbMoods[moodIndex][mode];
  const targetCore = useMemo(() => new THREE.Color(mood.core), [mood.core]);
  const targetGlow = useMemo(() => new THREE.Color(mood.glow), [mood.glow]);
  const { viewport } = useThree();
  const wide = viewport.width > 8;
  // Wide screens: to the right of the headline. Narrow: tucked into the top-right corner.
  const home = wide
    ? new THREE.Vector3(viewport.width * 0.22, 0, 0)
    : new THREE.Vector3(viewport.width * 0.42, viewport.height * 0.3, -1);
  const baseScale = wide ? 1.7 : 1.1;

  useEffect(() => () => void (document.body.style.cursor = ""), []);

  useFrame((state, delta) => {
    const mat = material.current;
    // Colour blends smoothly to the current mood even with motion reduced.
    mat.color.lerp(targetCore, 0.06);
    mat.emissive.lerp(targetGlow, 0.06);
    if (!animate) {
      state.invalidate();
      return;
    }
    // Once the visitor scrolls past the hero, the blob drifts back and out of the way of content.
    const s = Math.min(1, scrollProgress() * 4);
    const m = mesh.current;
    pulse.current = Math.max(0, pulse.current - delta * 2.5);
    mat.distort = THREE.MathUtils.lerp(mat.distort, hovered.current ? 0.6 : 0.38, 0.08);
    const scale = baseScale * (1 + (hovered.current ? 0.06 : 0) + pulse.current * 0.12);
    m.scale.setScalar(THREE.MathUtils.lerp(m.scale.x, scale, 0.15));
    m.rotation.y += delta * (0.12 + pulse.current * 2);
    m.rotation.x = THREE.MathUtils.lerp(m.rotation.x, state.pointer.y * 0.35 + s, 0.05);
    m.position.x = THREE.MathUtils.lerp(m.position.x, home.x + s * viewport.width * 0.12, 0.05);
    m.position.y = THREE.MathUtils.lerp(m.position.y, home.y + s * 0.5, 0.05);
    m.position.z = THREE.MathUtils.lerp(m.position.z, home.z - s * 3, 0.05);
  });

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    if (!canInteract(e.nativeEvent.target)) return;
    hovered.current = true;
    document.body.style.cursor = "pointer";
  };
  const onOut = () => {
    hovered.current = false;
    document.body.style.cursor = "";
  };
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (!canInteract(e.nativeEvent.target)) return;
    const next = (moodIndex + 1) % orbMoods.length;
    setMoodIndex(next);
    pulse.current = 1;
    window.dispatchEvent(new CustomEvent(ORB_MOOD_EVENT, { detail: orbMoods[next].name }));
  };

  return (
    <mesh ref={mesh} position={home} scale={baseScale}>
      <icosahedronGeometry args={[1, 48]} />
      <MeshDistortMaterial
        ref={material}
        color={orbMoods[0][mode].core}
        emissive={orbMoods[0][mode].glow}
        emissiveIntensity={p.emissive}
        roughness={0.15}
        metalness={0.35}
        distort={animate ? 0.38 : 0.25}
        speed={animate ? 1.6 : 0}
      />
      {/* Cheap invisible hit-sphere: raycasting the 40k-triangle orb on every pointer move would be wasteful. */}
      <mesh onPointerOver={onOver} onPointerOut={onOut} onClick={onClick}>
        <sphereGeometry args={[1.05, 16, 16]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </mesh>
  );
}

function Satellites({ mode, count }: { mode: ColorMode; count: number }) {
  const p = palettes[mode];
  const { viewport } = useThree();
  const { width, height } = viewport;
  // Deterministic ring around the edges of the viewport, so shapes frame the content instead of crossing it.
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + 0.4;
        return {
          position: [Math.cos(angle) * width * 0.46, Math.sin(angle) * height * 0.42, -1.5 - (i % 3)] as [number, number, number],
          kind: i % 3,
          scale: (0.25 + (i % 4) * 0.08) * Math.min(1, width / 9),
        };
      }),
    [count, width, height],
  );

  return (
    <>
      {items.map((it, i) => (
        <Float key={i} speed={1 + (i % 3) * 0.4} rotationIntensity={1.2} floatIntensity={1.4}>
          <mesh position={it.position} scale={it.scale}>
            {it.kind === 0 && <torusGeometry args={[1, 0.32, 16, 48]} />}
            {it.kind === 1 && <octahedronGeometry args={[1, 0]} />}
            {it.kind === 2 && <icosahedronGeometry args={[1, 0]} />}
            <meshStandardMaterial color={it.kind === 0 ? p.glow : p.wire} wireframe={it.kind !== 0} roughness={0.3} metalness={0.5} />
          </mesh>
        </Float>
      ))}
    </>
  );
}

/** Subtle camera drift toward the pointer for depth. */
function CameraRig({ animate }: { animate: boolean }) {
  useFrame((state) => {
    if (!animate) return;
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, state.pointer.x * 0.6, 0.03);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, state.pointer.y * 0.4, 0.03);
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

/** If WebGL is unavailable or crashes, fall back to the CSS gradient behind it. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function Scene({ mode, reducedMotion }: { mode: ColorMode; reducedMotion: boolean }) {
  const p = palettes[mode];
  const small = typeof window !== "undefined" && window.innerWidth < 768;
  const animate = !reducedMotion;
  const [ready, setReady] = useState(false);

  return (
    <SceneBoundary>
      <Canvas
        // The canvas sits behind the page, so listen for pointer events on the app root instead.
        eventSource={document.getElementById("root") ?? undefined}
        eventPrefix="client"
        onCreated={() => requestAnimationFrame(() => setReady(true))}
        style={{ opacity: ready ? 1 : 0, transition: "opacity 1.2s ease" }}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 7], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop={animate ? "always" : "demand"}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={mode === "dark" ? 0.4 : 0.9} />
          <directionalLight position={[4, 5, 5]} intensity={mode === "dark" ? 1.6 : 1.2} />
          <pointLight position={[-5, -3, 2]} intensity={30} color={p.glow} />
          <pointLight position={[5, 2, -2]} intensity={20} color={p.wire} />
          <Core mode={mode} animate={animate} />
          <Satellites mode={mode} count={small ? 4 : 7} />
          <Sparkles count={small ? 40 : 90} scale={[14, 8, 6]} size={2.2} speed={animate ? 0.3 : 0} color={p.sparkle} opacity={0.7} />
          <CameraRig animate={animate} />
        </Suspense>
      </Canvas>
    </SceneBoundary>
  );
}
