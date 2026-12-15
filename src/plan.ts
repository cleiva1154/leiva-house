import type { InspirationId } from "./inspirations";

/** Feet. North is −Z (the porch). A design-study reading of Edmar sheets A-2 and A-3, not a measured model. */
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
    x: 16,
    z: -8,
    w: 28,
    d: 8,
    shot: { position: [30, 5.2, -5.6], target: [30, 3.6, 2] },
  },
  {
    id: "family",
    name: "Family Entertainment",
    floor: 0,
    x: 0,
    z: 0,
    w: 28,
    d: 24,
    shot: { position: [21.2, 5.35, 20.4], target: [8.2, 3.3, 10.6] },
  },
  {
    id: "foyer",
    name: "Stair Hall",
    floor: 0,
    x: 28,
    z: 0,
    w: 12,
    d: 14,
    shot: { position: [31.2, 5.4, 5.2], target: [37.2, 4.2, 16] },
  },
  {
    id: "hall",
    name: "First Hallway",
    floor: 0,
    x: 0,
    z: 24,
    w: 42,
    d: 5,
    shot: { position: [22, 5.3, 26.4], target: [8, 3.6, 26.4] },
  },
  {
    id: "kitchen",
    name: "Kitchen",
    floor: 0,
    x: 0,
    z: 29,
    w: 26,
    d: 12,
    shot: { position: [18, 5.5, 38.2], target: [8, 3.2, 34] },
  },
  {
    id: "dining",
    name: "Dining",
    floor: 0,
    x: 26,
    z: 29,
    w: 16,
    d: 12,
    shot: { position: [39, 5.5, 37.5], target: [33, 3.4, 34.5] },
  },
  {
    id: "bedroom",
    name: "Bedroom",
    floor: 0,
    x: 40,
    z: 0,
    w: 18,
    d: 18,
    shot: { position: [54.5, 5.4, 13], target: [48, 3.3, 3.2] },
  },
  {
    id: "bath",
    name: "Bathroom",
    floor: 0,
    x: 40,
    z: 18,
    w: 12,
    d: 6,
    shot: { position: [43.2, 5.3, 22.6], target: [49, 3.4, 20.6] },
  },
  {
    id: "rear-bedroom",
    name: "Rear Bedroom",
    floor: 0,
    x: 42,
    z: 24,
    w: 16,
    d: 17,
    shot: { position: [54.5, 5.4, 36], target: [48, 3.2, 29] },
  },
  {
    id: "landing",
    name: "Landing",
    floor: 1,
    x: 28,
    z: 0,
    w: 12,
    d: 24,
    shot: { position: [33.5, 15.5, 7.5], target: [12, 7.5, 12] },
  },
  {
    id: "primary",
    name: "Primary Bedroom",
    floor: 1,
    x: 40,
    z: 0,
    w: 18,
    d: 16,
    shot: { position: [54.2, 15.5, 12], target: [47.5, 13.6, 3] },
  },
  {
    id: "primary-bath",
    name: "Primary Bath",
    floor: 1,
    x: 40,
    z: 16,
    w: 12,
    d: 8,
    shot: { position: [43.5, 15.4, 21.5], target: [50, 13.8, 19.5] },
  },
  {
    id: "upper-bedroom",
    name: "Upper Bedroom",
    floor: 1,
    x: 28,
    z: 29,
    w: 16,
    d: 12,
    shot: { position: [40, 15.5, 37.5], target: [34, 13.6, 33] },
  },
  {
    id: "upper-bath",
    name: "Upper Bath",
    floor: 1,
    x: 44,
    z: 29,
    w: 8,
    d: 12,
    shot: { position: [46.2, 15.4, 38.5], target: [48.5, 13.8, 33] },
  },
  {
    id: "laundry",
    name: "Laundry",
    floor: 1,
    x: 52,
    z: 29,
    w: 6,
    d: 12,
    shot: { position: [54.8, 15.4, 38.2], target: [55, 13.6, 32] },
  },
];

export const MAIN_OVERVIEW: Shot = {
  position: [62, 34, 48],
  target: [28, 1, 16],
};
export const UPPER_OVERVIEW: Shot = {
  position: [64, 40, 50],
  target: [38, 11, 16],
};
export const EXTERIOR_SHOT: Shot = {
  position: [-20, 16, -32],
  target: [30, 7, 14],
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
    x1: 0, z1: 0, x2: 28, z2: 0,
    span: "tall",
    face: "out",
    openings: [
      { at: 2, w: 7, sill: 2.15, head: 7.55, kind: "window" },
      { at: 18, w: 7, sill: 2.15, head: 7.55, kind: "window" },
    ],
  },
  {
    x1: 28, z1: 0, x2: 58, z2: 0,
    span: "shell",
    face: "out",
    openings: [
      { at: 3.2, w: 3.3, sill: 0, head: 7.15, kind: "entry" },
      { at: 6.7, w: 1.5, sill: 1.6, head: 7.15, kind: "window" },
      { at: 16, w: 10, sill: 2.2, head: 7.45, kind: "window" },
      { at: 2.2, w: 6.5, sill: U + 2.3, head: U + 7.15, kind: "window" },
      { at: 16, w: 10, sill: U + 2.2, head: U + 7.2, kind: "window" },
    ],
  },
  {
    x1: 0, z1: 0, x2: 0, z2: 24,
    span: "tall",
    face: "out",
    openings: [
      { at: 2.4, w: 4.6, sill: 2.05, head: 11.4, kind: "window" },
      { at: 16, w: 5, sill: 2.2, head: 7.5, kind: "window" },
    ],
  },
  {
    x1: 0, z1: 24, x2: 0, z2: 41,
    span: "main",
    face: "out",
    openings: [{ at: 7.5, w: 7, sill: 3.45, head: 7.55, kind: "window" }],
  },
  {
    x1: 0, z1: 41, x2: 28, z2: 41,
    span: "main",
    cut: true,
    face: "out",
    openings: [
      { at: 2, w: 9, sill: 2.3, head: 7.5, kind: "window" },
      { at: 14, w: 10, sill: 0, head: 7.55, kind: "window" },
    ],
  },
  {
    x1: 28, z1: 41, x2: 58, z2: 41,
    span: "shell",
    cut: true,
    face: "out",
    openings: [
      { at: 16, w: 8, sill: 2.2, head: 7.3, kind: "window" },
      { at: 3, w: 8, sill: U + 2.2, head: U + 7.2, kind: "window" },
      { at: 18, w: 6, sill: U + 2.4, head: U + 6.6, kind: "window" },
    ],
  },
  {
    x1: 58, z1: 0, x2: 58, z2: 41,
    span: "shell",
    cut: true,
    face: "out",
    openings: [
      { at: 4, w: 6, sill: 2.2, head: 7.3, kind: "window" },
      { at: 28, w: 6, sill: 2.2, head: 7.2, kind: "window" },
      { at: 4, w: 6, sill: U + 2.3, head: U + 7.15, kind: "window" },
      { at: 32, w: 4, sill: U + 3.2, head: U + 6.4, kind: "window" },
    ],
  },
  {
    x1: 28, z1: 0, x2: 28, z2: 12,
    span: "main",
    face: "in",
    openings: [{ at: 0.8, w: 10.2, sill: 0, head: 7.35, kind: "cased" }],
  },
  {
    x1: 0, z1: 29, x2: 40, z2: 29,
    span: "main",
    face: "in",
    openings: [
      { at: 1.5, w: 12, sill: 0, head: 7.3, kind: "cased" },
      { at: 20, w: 12, sill: 0, head: 7.3, kind: "cased" },
    ],
  },
  {
    x1: 40, z1: 0, x2: 40, z2: 18,
    span: "main",
    face: "in",
    openings: [{ at: 6, w: 2.8, sill: 0, head: 6.9, kind: "door" }],
  },
  {
    x1: 40, z1: 18, x2: 40, z2: 24,
    span: "main",
    face: "in",
  },
  {
    x1: 40, z1: 18, x2: 52, z2: 18,
    span: "main",
    face: "in",
    openings: [{ at: 1.4, w: 2.6, sill: 0, head: 6.85, kind: "door" }],
  },
  {
    x1: 40, z1: 24, x2: 52, z2: 24,
    span: "main",
    face: "in",
  },
  {
    x1: 52, z1: 18, x2: 58, z2: 18,
    span: "main",
    face: "in",
    openings: [{ at: 0.5, w: 2.4, sill: 0, head: 6.8, kind: "cased" }],
  },
  {
    x1: 42, z1: 24, x2: 42, z2: 41,
    span: "main",
    face: "in",
    openings: [{ at: 1.1, w: 2.8, sill: 0, head: 6.9, kind: "door" }],
  },
  {
    x1: 40, z1: 0, x2: 40, z2: 16,
    span: "upper",
    face: "in",
    openings: [{ at: 5, w: 2.8, sill: U, head: U + 6.9, kind: "door" }],
  },
  {
    x1: 40, z1: 16, x2: 52, z2: 16,
    span: "upper",
    face: "in",
    openings: [{ at: 1.6, w: 2.6, sill: U, head: U + 6.85, kind: "door" }],
  },
  {
    x1: 52, z1: 16, x2: 58, z2: 16,
    span: "upper",
    face: "in",
    openings: [{ at: 0.4, w: 2.5, sill: U, head: U + 6.8, kind: "cased" }],
  },
  {
    x1: 28, z1: 29, x2: 44, z2: 29,
    span: "upper",
    face: "in",
    openings: [{ at: 2, w: 2.8, sill: U, head: U + 6.9, kind: "door" }],
  },
  {
    x1: 44, z1: 29, x2: 44, z2: 41,
    span: "upper",
    face: "in",
    openings: [{ at: 1.2, w: 2.6, sill: U, head: U + 6.85, kind: "door" }],
  },
  {
    x1: 52, z1: 29, x2: 52, z2: 41,
    span: "upper",
    face: "in",
    openings: [{ at: 1.3, w: 2.6, sill: U, head: U + 6.85, kind: "door" }],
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
  { x: 16, z: -7.85, w: 28, d: 7.7, level: 0, deck: true },
  { x: 0, z: 0, w: 28, d: 24, level: 0 },
  { x: 28, z: 0, w: 12, d: 12.2, level: 0 },
  { x: 28, z: 12.2, w: 7.2, d: 11.8, level: 0 },
  { x: 40, z: 0, w: 18, d: 24, level: 0 },
  { x: 0, z: 24, w: 42, d: 5, level: 0 },
  { x: 0, z: 29, w: 26, d: 12, level: 0 },
  { x: 26, z: 29, w: 16, d: 12, level: 0 },
  { x: 42, z: 24, w: 16, d: 17, level: 0 },
  { x: 27.55, z: 0, w: 12.45, d: 12.2, level: 1 },
  { x: 28, z: 12.2, w: 7.2, d: 11.8, level: 1 },
  { x: 28, z: 24, w: 14, d: 5, level: 1 },
  { x: 40, z: 0, w: 18, d: 24, level: 1 },
  { x: 28, z: 29, w: 16, d: 12, level: 1 },
  { x: 44, z: 29, w: 8, d: 12, level: 1 },
  { x: 52, z: 29, w: 6, d: 12, level: 1 },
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
