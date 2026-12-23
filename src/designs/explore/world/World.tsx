import { Component, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import type { ColorMode } from "../../../config/designs";
import { worldPalettes, type ZoneId } from "../game/config";
import type { Controls } from "../game/controls";
import { Car } from "./Car";
import { Environment } from "./Environment";
import { Landmarks } from "./Landmarks";
import { Planet } from "./Planet";
import { Scenery } from "./Scenery";

interface Props {
  controls: Controls;
  mode: ColorMode;
  activeZone: ZoneId | null;
  onZoneChange: (zone: ZoneId | null) => void;
  onReady: () => void;
  onError: () => void;
}

/** Reports WebGL failures to the page so it can fall back to the list view. */
class WorldBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** The whole 3D world. Loaded lazily: nothing here is downloaded until this design is opened. */
export default function World({ controls, mode, activeZone, onZoneChange, onReady, onError }: Props) {
  const palette = worldPalettes[mode];
  const small = window.innerWidth < 768;

  return (
    <WorldBoundary onError={onError}>
      <Canvas
        dpr={small ? [1, 1.25] : [1, 1.5]}
        camera={{ fov: 55, near: 0.1, far: 400 }}
        gl={{ antialias: !small, powerPreference: "high-performance" }}
        onCreated={() => requestAnimationFrame(onReady)}
      >
        <Environment palette={palette} />
        <Planet palette={palette} />
        <Scenery palette={palette} />
        <Landmarks palette={palette} activeZone={activeZone} />
        <Car controls={controls} palette={palette} accent={mode === "dark" ? "#ffb347" : "#ff6b35"} onZoneChange={onZoneChange} />
      </Canvas>
    </WorldBoundary>
  );
}
