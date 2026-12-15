import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { UPPER_CEIL, type Shot } from "../plan";
import { buildColliders, moveWithCollision } from "./collision";

const EYE = 5.35;
const CRUISE = 12;
const FAST = 22;
const STEP = 0.4;

function glide(current: number, target: number, dt: number) {
  const reversing = target === 0 || Math.sign(target) !== Math.sign(current);
  const rate = reversing ? 6.2 : 14;
  return current + (target - current) * (1 - Math.exp(-rate * dt));
}

function approachAngle(current: number, target: number, dt: number) {
  const delta = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + delta * (1 - Math.exp(-11 * dt));
}

export function Walker({ shot, floorY }: { shot: Shot; floorY: number }) {
  const { camera, gl } = useThree();
  const colliders = useMemo(() => buildColliders(), []);
  const keys = useRef<Record<string, boolean>>({});
  const eye = useRef({ x: shot.position[0], y: shot.position[1], z: shot.position[2] });
  const velocity = useRef({ x: 0, y: 0, z: 0 });
  const yaw = useRef(0);
  const pitch = useRef(-0.08);
  const aimYaw = useRef(0);
  const aimPitch = useRef(-0.08);
  const intro = useRef(1);
  const handedBack = useRef(false);
  const key = `${shot.position.join(",")}|${shot.target.join(",")}|${floorY}`;

  const place = (x: number, y: number, z: number, nextYaw: number, nextPitch: number) => {
    eye.current.x = x;
    eye.current.y = y;
    eye.current.z = z;
    yaw.current = nextYaw;
    pitch.current = nextPitch;
    aimYaw.current = nextYaw;
    aimPitch.current = nextPitch;
    velocity.current.x = 0;
    velocity.current.y = 0;
    velocity.current.z = 0;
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
    intro.current = 1;
    place(shot.position[0], floorY + EYE, shot.position[2], nextYaw, nextPitch);
  }, [key, floorY, shot.position, shot.target, camera]);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      keys.current[event.code] = true;
      if (
        event.code === "Space" ||
        event.code.startsWith("Arrow") ||
        event.code === "KeyW" ||
        event.code === "KeyA" ||
        event.code === "KeyS" ||
        event.code === "KeyD"
      ) {
        intro.current = 0;
        event.preventDefault();
        if (!handedBack.current && document.pointerLockElement !== gl.domElement) {
          const request = gl.domElement.requestPointerLock();
          void Promise.resolve(request).catch(() => {});
        }
      }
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
  }, [gl]);

  useEffect(() => {
    const element = gl.domElement;

    const lock = () => {
      if (handedBack.current || document.pointerLockElement === element) return;
      const request = element.requestPointerLock();
      void Promise.resolve(request).catch(() => {});
    };

    const onClick = (event: MouseEvent) => {
      if (event.button !== 0) return;
      const target = event.target;
      if (!(target instanceof Element) || target !== element) return;
      handedBack.current = false;
      intro.current = 0;
      lock();
    };
    const onMove = (event: PointerEvent) => {
      const locked = document.pointerLockElement === element;
      const target = event.target;
      const overView = target === element;
      if (!locked && !overView) return;
      intro.current = 0;
      aimYaw.current -= event.movementX * 0.0022;
      aimPitch.current = Math.max(-1.45, Math.min(1.45, aimPitch.current - event.movementY * 0.0022));
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.code !== "Escape") return;
      handedBack.current = true;
      if (document.pointerLockElement) document.exitPointerLock();
    };

    window.addEventListener("click", onClick);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("click", onClick);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("keydown", onKey);
      if (document.pointerLockElement === element) document.exitPointerLock();
    };
  }, [gl]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const destX = shot.position[0];
    const destZ = shot.position[2];
    const destY = floorY + EYE;
    if (intro.current > 0) {
      const step = 1 - Math.pow(0.015, dt);
      eye.current.x += (destX - eye.current.x) * step;
      eye.current.z += (destZ - eye.current.z) * step;
      eye.current.y += (destY - eye.current.y) * step;
      const dx = shot.target[0] - eye.current.x;
      const dy = shot.target[1] - eye.current.y;
      const dz = shot.target[2] - eye.current.z;
      const lookYaw = Math.atan2(-dx, -dz);
      const lookPitch = Math.atan2(dy, Math.hypot(dx, dz));
      yaw.current = approachAngle(yaw.current, lookYaw, dt);
      pitch.current += (lookPitch - pitch.current) * step;
      aimYaw.current = yaw.current;
      aimPitch.current = pitch.current;
      intro.current = Math.max(0, intro.current - dt / 0.9);
      velocity.current.x = 0;
      velocity.current.y = 0;
      velocity.current.z = 0;
    } else {
      yaw.current = approachAngle(yaw.current, aimYaw.current, dt);
      pitch.current += (aimPitch.current - pitch.current) * (1 - Math.exp(-11 * dt));
      const speed = keys.current.ControlLeft || keys.current.ControlRight ? FAST : CRUISE;
      const forwardX = -Math.sin(yaw.current);
      const forwardZ = -Math.cos(yaw.current);
      const rightX = Math.cos(yaw.current);
      const rightZ = -Math.sin(yaw.current);
      let wishX = 0;
      let wishZ = 0;
      let wishY = 0;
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
      }
      if (keys.current.Space) wishY += speed;
      if (keys.current.ShiftLeft || keys.current.ShiftRight) wishY -= speed;

      const velocityNow = velocity.current;
      velocityNow.x = glide(velocityNow.x, wishX, dt);
      velocityNow.y = glide(velocityNow.y, wishY, dt);
      velocityNow.z = glide(velocityNow.z, wishZ, dt);

      let remainingX = velocityNow.x * dt;
      let remainingZ = velocityNow.z * dt;
      const bodyY = eye.current.y - 2;
      for (let pass = 0; pass < 5 && Math.hypot(remainingX, remainingZ) > 0.0001; pass += 1) {
        const distance = Math.hypot(remainingX, remainingZ);
        const scale = Math.min(1, STEP / distance);
        const stepX = remainingX * scale;
        const stepZ = remainingZ * scale;
        const beforeX = eye.current.x;
        const beforeZ = eye.current.z;
        const next = moveWithCollision(beforeX, beforeZ, stepX, stepZ, bodyY, colliders);
        eye.current.x = next.x;
        eye.current.z = next.z;
        if (Math.abs(next.x - (beforeX + stepX)) > 0.004) velocityNow.x = 0;
        if (Math.abs(next.z - (beforeZ + stepZ)) > 0.004) velocityNow.z = 0;
        remainingX -= stepX;
        remainingZ -= stepZ;
        if (velocityNow.x === 0) remainingX = 0;
        if (velocityNow.z === 0) remainingZ = 0;
      }
      eye.current.x = Math.max(-12, Math.min(74, eye.current.x));
      eye.current.z = Math.max(-14, Math.min(52, eye.current.z));
      eye.current.y = Math.max(2.2, Math.min(UPPER_CEIL + 2.2, eye.current.y + velocityNow.y * dt));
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
