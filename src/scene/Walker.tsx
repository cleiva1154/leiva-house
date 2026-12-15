import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { Shot } from "../plan";
import { buildColliders, moveWithCollision } from "./collision";

const EYE = 5.35;

export function Walker({ shot, floorY }: { shot: Shot; floorY: number }) {
  const { camera, gl } = useThree();
  const colliders = useMemo(() => buildColliders(), []);
  const keys = useRef<Record<string, boolean>>({});
  const eye = useRef({ x: shot.position[0], y: shot.position[1], z: shot.position[2] });
  const yaw = useRef(0);
  const pitch = useRef(-0.08);
  const flying = useRef(1);
  const dragging = useRef(false);
  const key = `${shot.position.join(",")}|${shot.target.join(",")}|${floorY}`;

  const place = (x: number, y: number, z: number, nextYaw: number, nextPitch: number) => {
    eye.current.x = x;
    eye.current.y = y;
    eye.current.z = z;
    yaw.current = nextYaw;
    pitch.current = nextPitch;
    camera.position.set(x, y, z);
    const cosPitch = Math.cos(nextPitch);
    camera.lookAt(
      x - Math.sin(nextYaw) * cosPitch,
      y + Math.sin(nextPitch),
      z - Math.cos(nextYaw) * cosPitch,
    );
  };

  useEffect(() => {
    const dx = shot.target[0] - shot.position[0];
    const dy = shot.target[1] - (floorY + EYE);
    const dz = shot.target[2] - shot.position[2];
    const nextYaw = Math.atan2(-dx, -dz);
    const nextPitch = Math.atan2(dy, Math.hypot(dx, dz));
    flying.current = 1;
    place(shot.position[0], floorY + EYE, shot.position[2], nextYaw, nextPitch);
  }, [key, floorY, shot.position, shot.target, camera]);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      keys.current[event.code] = true;
      if (event.code.startsWith("Arrow")) event.preventDefault();
    };
    const up = (event: KeyboardEvent) => {
      keys.current[event.code] = false;
    };
    const blur = () => {
      keys.current = {};
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, []);

  useEffect(() => {
    const element = gl.domElement;
    let lastX = 0;
    let lastY = 0;
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      dragging.current = true;
      lastX = event.clientX;
      lastY = event.clientY;
      flying.current = 0;
    };
    const onMove = (event: PointerEvent) => {
      if (!dragging.current) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      yaw.current -= dx * 0.0024;
      pitch.current = Math.max(-1.05, Math.min(1.05, pitch.current - dy * 0.002));
    };
    const onUp = () => {
      dragging.current = false;
    };
    element.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      element.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const destX = shot.position[0];
    const destZ = shot.position[2];
    const destY = floorY + EYE;
    if (flying.current > 0) {
      const step = 1 - Math.pow(0.015, dt);
      eye.current.x += (destX - eye.current.x) * step;
      eye.current.z += (destZ - eye.current.z) * step;
      eye.current.y += (destY - eye.current.y) * step;
      const dx = shot.target[0] - eye.current.x;
      const dy = shot.target[1] - eye.current.y;
      const dz = shot.target[2] - eye.current.z;
      yaw.current += (Math.atan2(-dx, -dz) - yaw.current) * step;
      pitch.current += (Math.atan2(dy, Math.hypot(dx, dz)) - pitch.current) * step;
      flying.current = Math.max(0, flying.current - dt / 0.9);
    } else {
      const speed = (keys.current.ShiftLeft || keys.current.ShiftRight ? 15 : 8.2) * dt;
      const forwardX = -Math.sin(yaw.current);
      const forwardZ = -Math.cos(yaw.current);
      const rightX = Math.cos(yaw.current);
      const rightZ = -Math.sin(yaw.current);
      let wishX = 0;
      let wishZ = 0;
      if (keys.current.KeyW || keys.current.ArrowUp) {
        wishX += forwardX;
        wishZ += forwardZ;
      }
      if (keys.current.KeyS || keys.current.ArrowDown) {
        wishX -= forwardX;
        wishZ -= forwardZ;
      }
      if (keys.current.KeyD || keys.current.ArrowRight) {
        wishX += rightX;
        wishZ += rightZ;
      }
      if (keys.current.KeyA || keys.current.ArrowLeft) {
        wishX -= rightX;
        wishZ -= rightZ;
      }
      const length = Math.hypot(wishX, wishZ);
      if (length > 0) {
        wishX = (wishX / length) * speed;
        wishZ = (wishZ / length) * speed;
        const next = moveWithCollision(eye.current.x, eye.current.z, wishX, wishZ, floorY + 3.1, colliders);
        eye.current.x = Math.max(-12, Math.min(74, next.x));
        eye.current.z = Math.max(-14, Math.min(52, next.z));
      }
      eye.current.y = destY;
    }

    const cosPitch = Math.cos(pitch.current);
    camera.position.set(eye.current.x, eye.current.y, eye.current.z);
    camera.lookAt(
      eye.current.x - Math.sin(yaw.current) * cosPitch,
      eye.current.y + Math.sin(pitch.current),
      eye.current.z - Math.cos(yaw.current) * cosPitch,
    );
  });

  return null;
}
