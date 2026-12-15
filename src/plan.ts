import type { InspirationId } from "./inspirations";

/** Feet. North is −Z (the covered porch and hearth wall). A design-study reading of Edmar sheet A-2, not a measured model. */
export const MAIN_H = 9.25;
export const UPPER_Y = 10.05;
export const UPPER_CEIL = 18.45;

export type FloorMode = 0 | 1 | "all";
export type ViewMode = "room" | "overview" | "exterior";

export type Shot = {
  position: [number, number, number];
  target: [number, number, number];
};

export type Room = {
  id: string;
  name: string;
  floor: 0 | 1;
  x: number;
  z: number;
  w: number;
  d: number;
  shot: Shot;
};

export const ROOMS: Room[] = [
  {
    id: "porch",
    name: "Covered Porch",
    floor: 0,
    x: 3,
    z: -8,
    w: 32,
    d: 8,
    shot: { position: [19, 5.2, -5.2], target: [19, 3.4, 4] },
  },
  {
    id: "family",
    name: "Family Entertainment",
    floor: 0,
    x: 0,
    z: 0,
    w: 22,
    d: 20,
    shot: { position: [12, 5.35, 15.5], target: [10, 3.2, 3] },
  },
  {
    id: "kitchen",
    name: "Kitchen",
    floor: 0,
    x: 22,
    z: 0,
    w: 16,
    d: 20,
    shot: { position: [28, 5.4, 15], target: [34, 3.2, 8] },
  },
  {
    id: "foyer",
    name: "Stair",
    floor: 0,
    x: 15,
    z: 20,
    w: 8,
    d: 12,
    shot: { position: [20.5, 5.4, 24], target: [16.5, 4, 30] },
  },
  {
    id: "hall",
    name: "First Hallway",
    floor: 0,
    x: 15,
    z: 20,
    w: 8,
    d: 28,
    shot: { position: [19, 5.3, 30], target: [19, 3.6, 42] },
  },
  {
    id: "master",
    name: "Master Bedroom",
    floor: 0,
    x: 0,
    z: 20,
    w: 15,
    d: 16,
    shot: { position: [8, 5.4, 24], target: [7, 3.2, 32] },
  },
  {
    id: "master-bath",
    name: "Master Bath",
    floor: 0,
    x: 0,
    z: 36,
    w: 15,
    d: 12,
    shot: { position: [8, 5.3, 40], target: [3, 3.4, 42] },
  },
  {
    id: "office",
    name: "Office",
    floor: 0,
    x: 23,
    z: 20,
    w: 15,
    d: 8,
    shot: { position: [30, 5.3, 25.5], target: [34, 3.2, 23] },
  },
  {
    id: "bath",
    name: "Bathroom",
    floor: 0,
    x: 23,
    z: 28,
    w: 15,
    d: 8,
    shot: { position: [28, 5.3, 32], target: [34, 3.4, 32] },
  },
  {
    id: "bedroom",
    name: "Bedroom 2",
    floor: 0,
    x: 23,
    z: 36,
    w: 15,
    d: 12,
    shot: { position: [30, 5.4, 40], target: [30, 3.2, 44] },
  },
  {
    id: "landing",
    name: "Landing",
    floor: 1,
    x: 14,
    z: 20,
    w: 10,
    d: 12,
    shot: { position: [19, 15.4, 24], target: [16, 13.5, 30] },
  },
  {
    id: "primary",
    name: "Upper West Room",
    floor: 1,
    x: 0,
    z: 22,
    w: 15,
    d: 14,
    shot: { position: [8, 15.4, 26], target: [6, 13.4, 32] },
  },
  {
    id: "primary-bath",
    name: "Upper Bath",
    floor: 1,
    x: 0,
    z: 36,
    w: 15,
    d: 12,
    shot: { position: [8, 15.4, 40], target: [4, 13.6, 42] },
  },
  {
    id: "upper-bedroom",
    name: "Upper East Room",
    floor: 1,
    x: 23,
    z: 22,
    w: 15,
    d: 14,
    shot: { position: [30, 15.4, 28], target: [32, 13.4, 24] },
  },
  {
    id: "upper-bath",
    name: "Upper Hall Bath",
    floor: 1,
    x: 23,
    z: 36,
    w: 8,
    d: 12,
    shot: { position: [26, 15.4, 42], target: [30, 13.6, 40] },
  },
  {
    id: "laundry",
    name: "Laundry",
    floor: 1,
    x: 31,
    z: 36,
    w: 7,
    d: 12,
    shot: { position: [34, 15.4, 42], target: [34, 13.6, 38] },
  },
];

export const MAIN_OVERVIEW: Shot = {
  position: [52, 38, 62],
  target: [19, 1, 22],
};
export const UPPER_OVERVIEW: Shot = {
  position: [50, 36, 62],
  target: [19, 11, 32],
};
export const EXTERIOR_SHOT: Shot = {
  position: [-6, 18, -26],
  target: [19, 6, 16],
};

export function shotFor(view: ViewMode, floor: FloorMode, roomId: string): Shot {
  if (view === "exterior") return EXTERIOR_SHOT;
  if (view === "overview") return floor === 1 ? UPPER_OVERVIEW : MAIN_OVERVIEW;
  return ROOMS.find((room) => room.id === roomId)?.shot ?? MAIN_OVERVIEW;
}

export type OpeningKind = "window" | "door" | "entry" | "cased";

export type Opening = {
  at: number;
  w: number;
  sill: number;
  head: number;
  kind: OpeningKind;
};

export type Span = "main" | "upper" | "tall" | "shell";

export type WallSpec = {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  span: Span;
  cut?: boolean;
  thick?: number;
  face: "in" | "out";
  openings?: Opening[];
};

const U = UPPER_Y;

export const WALLS: WallSpec[] = [
  {
    x1: 0, z1: 0, x2: 38, z2: 0,
    span: "main",
    face: "out",
    openings: [
      { at: 1.4, w: 3.4, sill: 0, head: 7.15, kind: "entry" },
      { at: 14.2, w: 5.4, sill: 2.2, head: 7.45, kind: "window" },
      { at: 24.5, w: 10, sill: 3.3, head: 7.4, kind: "window" },
    ],
  },
  {
    x1: 0, z1: 0, x2: 0, z2: 20,
    span: "main",
    face: "out",
    openings: [{ at: 4, w: 8, sill: 2.1, head: 7.5, kind: "window" }],
  },
  {
    x1: 0, z1: 20, x2: 0, z2: 48,
    span: "shell",
    face: "out",
    openings: [
      { at: 4, w: 6, sill: 2.2, head: 7.3, kind: "window" },
      { at: 18, w: 5, sill: 3.4, head: 7.2, kind: "window" },
      { at: 6, w: 6, sill: U + 2.2, head: U + 7.2, kind: "window" },
    ],
  },
  {
    x1: 38, z1: 0, x2: 38, z2: 20,
    span: "main",
    cut: true,
    face: "out",
    openings: [{ at: 3, w: 9, sill: 3.3, head: 7.4, kind: "window" }],
  },
  {
    x1: 38, z1: 20, x2: 38, z2: 48,
    span: "shell",
    cut: true,
    face: "out",
    openings: [
      { at: 2, w: 5, sill: 2.4, head: 7.2, kind: "window" },
      { at: 18, w: 6, sill: 2.2, head: 7.3, kind: "window" },
      { at: 5, w: 6, sill: U + 2.3, head: U + 7.1, kind: "window" },
    ],
  },
  {
    x1: 0, z1: 48, x2: 38, z2: 48,
    span: "shell",
    cut: true,
    face: "out",
    openings: [
      { at: 3, w: 6, sill: 3.2, head: 7.2, kind: "window" },
      { at: 26, w: 7, sill: 2.2, head: 7.3, kind: "window" },
      { at: 4, w: 8, sill: U + 2.2, head: U + 7.2, kind: "window" },
      { at: 24, w: 8, sill: U + 2.2, head: U + 7.2, kind: "window" },
    ],
  },
  {
    x1: 0, z1: 20, x2: 38, z2: 20,
    span: "upper",
    face: "out",
  },
  {
    x1: 22, z1: 0, x2: 22, z2: 20,
    span: "main",
    face: "in",
    openings: [{ at: 4, w: 8, sill: 0, head: 7.3, kind: "cased" }],
  },
  {
    x1: 0, z1: 20, x2: 15, z2: 20,
    span: "main",
    face: "in",
  },
  {
    x1: 23, z1: 20, x2: 38, z2: 20,
    span: "main",
    face: "in",
    openings: [{ at: 2, w: 3, sill: 0, head: 6.9, kind: "door" }],
  },
  {
    x1: 15, z1: 20, x2: 15, z2: 48,
    span: "main",
    face: "in",
    openings: [
      { at: 13, w: 3, sill: 0, head: 6.9, kind: "door" },
      { at: 22, w: 2.8, sill: 0, head: 6.9, kind: "door" },
    ],
  },
  {
    x1: 23, z1: 20, x2: 23, z2: 48,
    span: "main",
    face: "in",
    openings: [
      { at: 2, w: 2.8, sill: 0, head: 6.9, kind: "door" },
      { at: 10, w: 2.6, sill: 0, head: 6.9, kind: "door" },
      { at: 20, w: 2.8, sill: 0, head: 6.9, kind: "door" },
    ],
  },
  {
    x1: 0, z1: 36, x2: 15, z2: 36,
    span: "main",
    face: "in",
    openings: [{ at: 6, w: 2.8, sill: 0, head: 6.9, kind: "door" }],
  },
  {
    x1: 23, z1: 28, x2: 38, z2: 28,
    span: "main",
    face: "in",
    openings: [{ at: 5, w: 2.6, sill: 0, head: 6.9, kind: "door" }],
  },
  {
    x1: 23, z1: 36, x2: 38, z2: 36,
    span: "main",
    face: "in",
    openings: [{ at: 5, w: 2.8, sill: 0, head: 6.9, kind: "door" }],
  },
];

export type Slab = {
  x: number;
  z: number;
  w: number;
  d: number;
  level: 0 | 1;
  deck?: boolean;
};

export const SLABS: Slab[] = [
  { x: 3, z: -8, w: 32, d: 8, level: 0, deck: true },
  { x: 0, z: 0, w: 22, d: 20, level: 0 },
  { x: 22, z: 0, w: 16, d: 20, level: 0 },
  { x: 15, z: 20, w: 8, d: 28, level: 0 },
  { x: 0, z: 20, w: 15, d: 16, level: 0 },
  { x: 0, z: 36, w: 15, d: 12, level: 0 },
  { x: 23, z: 20, w: 15, d: 8, level: 0 },
  { x: 23, z: 28, w: 15, d: 8, level: 0 },
  { x: 23, z: 36, w: 15, d: 12, level: 0 },
  { x: 0, z: 20, w: 15, d: 28, level: 1 },
  { x: 23, z: 20, w: 15, d: 28, level: 1 },
  { x: 15, z: 32.6, w: 8, d: 15.4, level: 1 },
];

export type BoxSpec = {
  position: [number, number, number];
  size: [number, number, number];
  rotationY: number;
};

export function wallLength(wall: WallSpec): number {
  return Math.hypot(wall.x2 - wall.x1, wall.z2 - wall.z1);
}

export function wallSolids(
  wall: WallSpec,
  y0: number,
  y1: number,
): BoxSpec[] {
  const dx = wall.x2 - wall.x1;
  const dz = wall.z2 - wall.z1;
  const len = Math.hypot(dx, dz);
  if (len < 0.05 || y1 - y0 < 0.05) return [];
  const dirX = dx / len;
  const dirZ = dz / len;
  const rotationY = Math.atan2(-dirZ, dirX);
  const thick = wall.thick ?? (wall.face === "out" ? 0.5 : 0.4);
  const boxes: BoxSpec[] = [];

  const push = (t0: number, t1: number, ya: number, yb: number) => {
    if (t1 - t0 < 0.04 || yb - ya < 0.04) return;
    const t = (t0 + t1) / 2;
    boxes.push({
      position: [wall.x1 + dirX * t, (ya + yb) / 2, wall.z1 + dirZ * t],
      size: [t1 - t0, yb - ya, thick],
      rotationY,
    });
  };

  const gaps = (wall.openings ?? [])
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
    push(cursor, opening.t0, y0, y1);
    push(opening.t0, opening.t1, y0, Math.max(y0, opening.sill));
    push(opening.t0, opening.t1, Math.min(y1, opening.head), y1);
    cursor = opening.t1;
  }
  push(cursor, len, y0, y1);
  return boxes;
}

export type DressedOpening = {
  position: [number, number, number];
  rotationY: number;
  w: number;
  h: number;
  kind: OpeningKind;
};

export function dressedOpenings(wall: WallSpec, y0: number, y1: number): DressedOpening[] {
  const dx = wall.x2 - wall.x1;
  const dz = wall.z2 - wall.z1;
  const len = Math.hypot(dx, dz);
  if (len < 0.05) return [];
  const dirX = dx / len;
  const dirZ = dz / len;
  const rotationY = Math.atan2(-dirZ, dirX);
  const dressed: DressedOpening[] = [];
  for (const opening of wall.openings ?? []) {
    const sill = Math.max(opening.sill, y0);
    const head = Math.min(opening.head, y1);
    if (head - sill < 0.2) continue;
    if (opening.at > len || opening.at + opening.w < 0) continue;
    const t = opening.at + opening.w / 2;
    dressed.push({
      position: [wall.x1 + dirX * t, (sill + head) / 2, wall.z1 + dirZ * t],
      rotationY,
      w: opening.w,
      h: head - sill,
      kind: opening.kind,
    });
  }
  return dressed;
}

export function yRange(
  span: Span,
  floor: FloorMode,
  view: ViewMode,
): [number, number] | null {
  const peeled = view !== "exterior";
  if (span === "upper") {
    if (floor === 0 && peeled) return null;
    return [UPPER_Y, UPPER_CEIL];
  }
  if (span === "main") {
    if (floor === 1 && peeled) return null;
    return [0, MAIN_H];
  }
  if (span === "tall") return [0, UPPER_CEIL];
  if (floor === 0 && peeled) return [0, MAIN_H];
  return [0, UPPER_CEIL];
}

export function upperIsUp(floor: FloorMode, view: ViewMode): boolean {
  return view === "exterior" || floor !== 0;
}

export function mainPartitionsUp(floor: FloorMode, view: ViewMode): boolean {
  return view === "exterior" || floor !== 1;
}

export const STYLE_KEYS: InspirationId[] = ["rustic", "pale", "clay"];
