import { useEffect } from "react";
import type { ZoneId } from "./config";

/**
 * Mutable input state shared between the keyboard, the touch joystick and the car.
 * Deliberately not React state: it changes every frame and nothing needs to re-render.
 */
export interface Controls {
  throttle: number; // -1 (reverse) .. 1 (forward)
  steer: number; // -1 (right) .. 1 (left)
  boost: boolean;
  brake: boolean;
  /** False while menus/start screen are open, so typing never drives the car. */
  enabled: boolean;
  /** Set by the UI to ask the car to jump to a landmark; consumed (cleared) by the car. */
  teleportTo: ZoneId | null;
  /** Written by the car every frame (world units/s) for the HUD speedometer. */
  speed: number;
}

export function createControls(): Controls {
  return { throttle: 0, steer: 0, boost: false, brake: false, enabled: false, teleportTo: null, speed: 0 };
}

const FORWARD = ["KeyW", "ArrowUp"];
const BACK = ["KeyS", "ArrowDown"];
const LEFT = ["KeyA", "ArrowLeft"];
const RIGHT = ["KeyD", "ArrowRight"];

export function useKeyboardControls(controls: Controls) {
  useEffect(() => {
    const pressed = new Set<string>();

    const apply = () => {
      const has = (codes: string[]) => codes.some((c) => pressed.has(c));
      controls.throttle = (has(FORWARD) ? 1 : 0) - (has(BACK) ? 1 : 0);
      controls.steer = (has(LEFT) ? 1 : 0) - (has(RIGHT) ? 1 : 0);
      controls.boost = pressed.has("ShiftLeft") || pressed.has("ShiftRight");
      controls.brake = pressed.has("Space");
    };

    const isTyping = (e: KeyboardEvent) =>
      e.target instanceof HTMLElement && !!e.target.closest("input, textarea, select, [contenteditable]");

    const onDown = (e: KeyboardEvent) => {
      if (isTyping(e) || !controls.enabled) return;
      if ([...FORWARD, ...BACK, ...LEFT, ...RIGHT, "Space"].includes(e.code)) e.preventDefault();
      pressed.add(e.code);
      apply();
    };
    const onUp = (e: KeyboardEvent) => {
      pressed.delete(e.code);
      apply();
    };
    // Releasing keys while the window is unfocused would otherwise leave the car driving.
    const reset = () => {
      pressed.clear();
      apply();
    };

    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", reset);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", reset);
    };
  }, [controls]);
}
