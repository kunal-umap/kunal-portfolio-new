import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CAR, PLANET_RADIUS, ZONE_RADIUS, type WorldPalette, type ZoneId } from "../game/config";
import type { Controls } from "../game/controls";
import { obstacles, placedLandmarks, SPAWN } from "../game/layout";
import { surfaceDistance } from "../game/math";
import { CarModel, createCarRig, WHEEL_RADIUS } from "./CarModel";

interface Props {
  controls: Controls;
  palette: WorldPalette;
  accent: string;
  onZoneChange: (zone: ZoneId | null) => void;
}

const tmpAxis = new THREE.Vector3();
const tmpQ = new THREE.Quaternion();

/** Rotate `v` about `axis` by `angle` in place. */
function rotate(v: THREE.Vector3, axis: THREE.Vector3, angle: number) {
  return v.applyQuaternion(tmpQ.setFromAxisAngle(axis, angle));
}

/** Project `f` onto the tangent plane at `up` and renormalise (keeps the heading valid). */
function tangent(f: THREE.Vector3, up: THREE.Vector3) {
  return f.sub(up.clone().multiplyScalar(f.dot(up))).normalize();
}

function startPose() {
  const up = SPAWN.clone();
  const target = placedLandmarks.find((l) => l.id === "about")!.normal;
  return { up, forward: tangent(target.clone(), up) };
}

/** Place the car just outside a landmark, facing it. */
function poseNear(zone: ZoneId) {
  const l = placedLandmarks.find((x) => x.id === zone)!;
  // Step back from the building toward the spawn (or any tangent at the south pole).
  let away = tangent(SPAWN.clone(), l.normal.clone());
  if (!Number.isFinite(away.x) || away.lengthSq() < 0.5) away = new THREE.Vector3(1, 0, 0);
  const angle = (l.solidRadius + 3.2) / PLANET_RADIUS;
  const up = l.normal.clone().multiplyScalar(Math.cos(angle)).addScaledVector(away, Math.sin(angle)).normalize();
  const forward = tangent(l.normal.clone(), up);
  return { up, forward };
}

export function Car({ controls, palette, accent, onZoneChange }: Props) {
  const root = useRef<THREE.Group>(null!);
  const rig = useRef(createCarRig());
  const motion = useRef({ steerAngle: 0, spin: 0, pitch: 0, roll: 0, lastSpeed: 0 });
  const headlightTarget = useMemo(() => new THREE.Object3D(), []);
  const state = useRef({ ...startPose(), speed: 0, zone: null as ZoneId | null });
  const { camera } = useThree();

  // Snap the camera behind the car on first frame instead of flying in from the origin.
  useEffect(() => {
    const { up, forward } = state.current;
    camera.up.copy(up);
    camera.position.copy(up.clone().multiplyScalar(PLANET_RADIUS + 5).addScaledVector(forward, -9));
  }, [camera]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 1 / 20);
    const s = state.current;

    if (controls.teleportTo) {
      Object.assign(s, poseNear(controls.teleportTo), { speed: 0 });
      controls.teleportTo = null;
      camera.up.copy(s.up);
      camera.position.copy(s.up.clone().multiplyScalar(PLANET_RADIUS + 5).addScaledVector(s.forward, -9));
    }

    // --- driving ---
    const throttle = controls.enabled ? controls.throttle : 0;
    const steer = controls.enabled ? controls.steer : 0;
    const top = controls.boost ? CAR.boostSpeed : CAR.maxSpeed;
    if (throttle !== 0) {
      const braking = Math.sign(throttle) !== Math.sign(s.speed) && Math.abs(s.speed) > 0.5;
      s.speed += throttle * (braking ? CAR.brakeForce : CAR.acceleration) * dt;
    }
    if (controls.enabled && controls.brake) s.speed *= 1 - Math.min(1, 4 * dt);
    s.speed *= 1 - CAR.drag * dt * (throttle === 0 ? 1 : 0.25);
    s.speed = THREE.MathUtils.clamp(s.speed, -CAR.reverseSpeed, top);
    if (Math.abs(s.speed) < 0.02 && throttle === 0) s.speed = 0;

    // Steering only bites while moving; reversing inverts it, like a real car.
    const grip = THREE.MathUtils.clamp(Math.abs(s.speed) / 4, 0, 1) * Math.sign(s.speed);
    rotate(s.forward, s.up, steer * CAR.steerRate * grip * dt);

    // Move along the great circle in the heading direction.
    tmpAxis.crossVectors(s.up, s.forward).normalize();
    const step = (s.speed * dt) / PLANET_RADIUS;
    rotate(s.up, tmpAxis, step).normalize();
    rotate(s.forward, tmpAxis, step);
    tangent(s.forward, s.up);

    // --- collisions: push out of any obstacle and bounce back a little ---
    for (const o of obstacles) {
      const min = o.radius + CAR.radius;
      const d = surfaceDistance(s.up, o.normal);
      if (d < min) {
        let dir = tangent(s.up.clone(), o.normal.clone());
        if (!Number.isFinite(dir.x)) dir = s.forward.clone().negate();
        const a = min / PLANET_RADIUS;
        s.up.copy(o.normal).multiplyScalar(Math.cos(a)).addScaledVector(dir, Math.sin(a)).normalize();
        tangent(s.forward, s.up);
        s.speed *= -0.3;
      }
    }

    // --- zones ---
    let zone: ZoneId | null = null;
    for (const l of placedLandmarks) {
      if (surfaceDistance(s.up, l.normal) < (l.id === "secret" ? 5 : ZONE_RADIUS)) zone = l.id;
    }
    if (zone !== s.zone) {
      s.zone = zone;
      onZoneChange(zone);
    }
    controls.speed = s.speed;

    // --- car transform ---
    const right = new THREE.Vector3().crossVectors(s.up, s.forward);
    root.current.position.copy(s.up).multiplyScalar(PLANET_RADIUS);
    root.current.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, s.up, s.forward));
    // --- visual motion (purely cosmetic; physics above is unaffected) ---
    const mo = motion.current;
    const car = rig.current;
    const accel = (s.speed - mo.lastSpeed) / Math.max(dt, 1e-3);
    mo.lastSpeed = s.speed;
    // Front wheels ease toward the steering input instead of snapping.
    mo.steerAngle = THREE.MathUtils.lerp(mo.steerAngle, steer * 0.45, 1 - Math.exp(-dt * 10));
    car.steer.forEach((g) => g && (g.rotation.y = mo.steerAngle));
    // Roll distance ÷ radius = angle. Wrapped so the number never grows unbounded.
    mo.spin = (mo.spin + (s.speed * dt) / WHEEL_RADIUS) % (Math.PI * 2);
    car.spin.forEach((g) => g && (g.rotation.x = mo.spin));
    // Suspension feel: squat when accelerating, dive when braking, lean out of turns.
    const soft = 1 - Math.exp(-dt * 6);
    mo.pitch = THREE.MathUtils.lerp(mo.pitch, THREE.MathUtils.clamp(-accel / 30, -1, 1) * 0.045, soft);
    mo.roll = THREE.MathUtils.lerp(mo.roll, steer * grip * Math.min(1, Math.abs(s.speed) / CAR.maxSpeed) * 0.06, soft);
    if (car.body) {
      car.body.rotation.set(mo.pitch, 0, mo.roll);
      car.body.position.y = Math.abs(s.speed) > 1 ? Math.sin(performance.now() / 90) * 0.006 : 0;
    }
    // Brake lights when slowing on purpose, reverse lights when backing up.
    const braking = (controls.enabled && controls.brake) || (throttle !== 0 && Math.sign(throttle) !== Math.sign(s.speed) && Math.abs(s.speed) > 0.5);
    if (car.brakeLights) car.brakeLights.emissiveIntensity = braking ? 4 : palette.night ? 1.4 : 0.4;
    if (car.reverseLights) car.reverseLights.emissiveIntensity = s.speed < -0.3 ? 3 : 0;

    // --- chase camera ---
    const k = 1 - Math.exp(-dt * 4);
    const desired = s.up.clone().multiplyScalar(PLANET_RADIUS + 5.6).addScaledVector(s.forward, -10);
    camera.position.lerp(desired, k);
    camera.up.lerp(s.up, k).normalize();
    camera.lookAt(s.up.clone().multiplyScalar(PLANET_RADIUS + 1.4).addScaledVector(s.forward, 6));
    const persp = camera as THREE.PerspectiveCamera;
    const fov = 55 + Math.max(0, s.speed - CAR.maxSpeed * 0.6) * 0.9;
    if (Math.abs(persp.fov - fov) > 0.05) {
      persp.fov = THREE.MathUtils.lerp(persp.fov, fov, 0.08);
      persp.updateProjectionMatrix();
    }
  });

  // A touch of self-illumination at night keeps the car readable against the dark ground.
  return (
    <group ref={root}>
      <CarModel accent={accent} night={palette.night} rig={rig} />
      {palette.night && (
        <>
          <primitive object={headlightTarget} position={[0, 0, 8]} />
          <spotLight position={[0, 0.6, 1.2]} target={headlightTarget} angle={0.55} penumbra={0.6} distance={22} intensity={40} color="#fff1c9" />
        </>
      )}
    </group>
  );
}
