import { MAIN_H, UPPER_CEIL, UPPER_Y, WALLS, type WallSpec } from "../plan";

export type Collider = {
  cx: number;
  cz: number;
  hx: number;
  hz: number;
  cos: number;
  sin: number;
  y0: number;
  y1: number;
};

const PLAYER_RADIUS = 0.78;

function spanHeight(wall: WallSpec): [number, number] {
  if (wall.span === "upper") return [UPPER_Y, UPPER_CEIL];
  if (wall.span === "main") return [0, MAIN_H];
  return [0, UPPER_CEIL];
}

function addSpan(
  list: Collider[],
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  t0: number,
  t1: number,
  y0: number,
  y1: number,
  thick: number,
) {
  if (t1 - t0 < 0.08 || y1 - y0 < 0.25) return;
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const dirX = dx / len;
  const dirZ = dz / len;
  const mid = (t0 + t1) / 2;
  list.push({
    cx: x1 + dirX * mid,
    cz: z1 + dirZ * mid,
    hx: (t1 - t0) / 2,
    hz: thick / 2,
    cos: dirX,
    sin: dirZ,
    y0,
    y1,
  });
}

function box(cx: number, cz: number, hx: number, hz: number, y0: number, y1: number): Collider {
  return { cx, cz, hx, hz, cos: 1, sin: 0, y0, y1 };
}

export function buildColliders(): Collider[] {
  const list: Collider[] = [];
  for (const wall of WALLS) {
    const [y0, y1] = spanHeight(wall);
    const dx = wall.x2 - wall.x1;
    const dz = wall.z2 - wall.z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;
    const thick = wall.thick ?? (wall.face === "out" ? 0.52 : 0.44);
    const gaps = (wall.openings ?? [])
      .filter((opening) => opening.kind !== "window")
      .map((opening) => ({
        t0: Math.max(0, opening.at),
        t1: Math.min(len, opening.at + opening.w),
        sill: opening.sill,
        head: opening.head,
      }))
      .filter((opening) => opening.t1 - opening.t0 > 0.04 && opening.head > y0 + 0.05 && opening.sill < y1 - 0.05)
      .sort((a, b) => a.t0 - b.t0);

    let cursor = 0;
    for (const opening of gaps) {
      addSpan(list, wall.x1, wall.z1, wall.x2, wall.z2, cursor, opening.t0, y0, y1, thick);
      addSpan(list, wall.x1, wall.z1, wall.x2, wall.z2, opening.t0, opening.t1, y0, Math.max(y0, opening.sill), thick);
      addSpan(list, wall.x1, wall.z1, wall.x2, wall.z2, opening.t0, opening.t1, Math.min(y1, opening.head), y1, thick);
      cursor = opening.t1;
    }
    addSpan(list, wall.x1, wall.z1, wall.x2, wall.z2, cursor, len, y0, y1, thick);
  }

  list.push(box(37.4, 18, 1.75, 5.7, 0, UPPER_Y));
  list.push(box(27.6, 6.25, 0.18, 5.85, UPPER_Y, UPPER_Y + 3.2));
  list.push(box(37.4, 12.25, 2.3, 0.16, UPPER_Y, UPPER_Y + 3.2));
  list.push(box(35.25, 18.1, 0.16, 5.9, UPPER_Y, UPPER_Y + 3.2));
  return list;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function separate(px: number, pz: number, collider: Collider, y: number): { x: number; z: number } | null {
  if (y < collider.y0 + 0.2 || y > collider.y1 - 0.15) return null;
  const ox = px - collider.cx;
  const oz = pz - collider.cz;
  const lx = ox * collider.cos + oz * collider.sin;
  const lz = -ox * collider.sin + oz * collider.cos;
  const nearestX = clamp(lx, -collider.hx, collider.hx);
  const nearestZ = clamp(lz, -collider.hz, collider.hz);
  let nx = lx - nearestX;
  let nz = lz - nearestZ;
  const dist = Math.hypot(nx, nz);

  let nextX = lx;
  let nextZ = lz;
  if (dist >= PLAYER_RADIUS) return null;
  if (dist > 1e-4) {
    const push = (PLAYER_RADIUS - dist) / dist;
    nextX = lx + nx * push;
    nextZ = lz + nz * push;
  } else {
    const toLeft = lx + collider.hx;
    const toRight = collider.hx - lx;
    const toNear = lz + collider.hz;
    const toFar = collider.hz - lz;
    const nearest = Math.min(toLeft, toRight, toNear, toFar);
    if (nearest === toLeft) nextX = -collider.hx - PLAYER_RADIUS;
    else if (nearest === toRight) nextX = collider.hx + PLAYER_RADIUS;
    else if (nearest === toNear) nextZ = -collider.hz - PLAYER_RADIUS;
    else nextZ = collider.hz + PLAYER_RADIUS;
  }

  return {
    x: collider.cx + nextX * collider.cos - nextZ * collider.sin,
    z: collider.cz + nextX * collider.sin + nextZ * collider.cos,
  };
}

export function resolvePosition(x: number, z: number, y: number, colliders: Collider[]) {
  let px = x;
  let pz = z;
  for (let pass = 0; pass < 4; pass += 1) {
    for (const collider of colliders) {
      const pushed = separate(px, pz, collider, y);
      if (pushed) {
        px = pushed.x;
        pz = pushed.z;
      }
    }
  }
  return { x: px, z: pz };
}

export function moveWithCollision(
  x: number,
  z: number,
  dx: number,
  dz: number,
  y: number,
  colliders: Collider[],
) {
  const steppedX = resolvePosition(x + dx, z, y, colliders);
  return resolvePosition(steppedX.x, steppedX.z + dz, y, colliders);
}
