import { useMemo } from "react";
import * as THREE from "three";
import type { Palette } from "../inspirations";
import {
  MAIN_H,
  SLABS,
  UPPER_CEIL,
  UPPER_Y,
  WALLS,
  dressedOpenings,
  upperIsUp,
  wallSolids,
  yRange,
  type FloorMode,
  type ViewMode,
  type WallSpec,
} from "../plan";
import type { Maps } from "../textures";
import { repeatMap } from "../textures";

type Mode = { floor: FloorMode; view: ViewMode };

export function House({
  palette,
  maps,
  mode,
}: {
  palette: Palette;
  maps: Maps;
  mode: Mode;
}) {
  const showUpper = upperIsUp(mode.floor, mode.view);
  return (
    <group>
      {SLABS.map((slab, index) => {
        if (slab.level === 1 && !showUpper) return null;
        return (
          <FloorSlab
            key={`${slab.level}-${index}`}
            x={slab.x}
            z={slab.z}
            w={slab.w}
            d={slab.d}
            y={slab.level === 1 ? UPPER_Y : 0}
            color={slab.deck ? palette.wood : palette.floor}
            maps={maps}
            deck={slab.deck}
            thickness={slab.level === 1 ? UPPER_Y - MAIN_H : 0.28}
          />
        );
      })}

      {WALLS.map((wall, index) => (
        <WallMesh key={index} wall={wall} palette={palette} maps={maps} mode={mode} />
      ))}

      <Bulkhead palette={palette} mode={mode} />
      {showUpper && <LoftRail palette={palette} />}
      <Porch palette={palette} maps={maps} />
      <Stair palette={palette} showUpper={showUpper} />
      {mode.view === "exterior" && <Roof palette={palette} maps={maps} />}
      {mode.view === "room" && <Ceilings palette={palette} maps={maps} showUpper={showUpper} />}
    </group>
  );
}

function FloorSlab({
  x,
  z,
  w,
  d,
  y,
  color,
  maps,
  deck,
  thickness,
}: {
  x: number;
  z: number;
  w: number;
  d: number;
  y: number;
  color: string;
  maps: Maps;
  deck?: boolean;
  thickness: number;
}) {
  const tex = useMemo(
    () => repeatMap(maps.grain, Math.max(1, w / (deck ? 8 : 5.5)), Math.max(1, d / 0.55)),
    [maps.grain, w, d, deck],
  );
  const rough = useMemo(
    () => repeatMap(maps.grainRough, Math.max(1, w / 5.5), Math.max(1, d / 0.55)),
    [maps.grainRough, w, d],
  );
  return (
    <mesh position={[x + w / 2, y - thickness / 2, z + d / 2]} receiveShadow>
      <boxGeometry args={[w, thickness, d]} />
      <meshPhysicalMaterial
        map={tex}
        roughnessMap={rough}
        color={color}
        roughness={deck ? 0.62 : 0.48}
        metalness={0}
        clearcoat={deck ? 0 : 0.08}
        clearcoatRoughness={0.55}
      />
    </mesh>
  );
}

function WallMesh({
  wall,
  palette,
  maps,
  mode,
}: {
  wall: WallSpec;
  palette: Palette;
  maps: Maps;
  mode: Mode;
}) {
  const range = yRange(wall.span, mode.floor, mode.view);
  if (!range) return null;
  const [y0, y1] = range;
  const showWall = mode.view !== "overview" || !wall.cut;
  const solids = showWall ? wallSolids(wall, y0, y1) : [];
  const openings = dressedOpenings(wall, y0, y1);
  const showSiding = wall.face === "out" && mode.view === "exterior";
  return (
    <group>
      {solids.map((box, index) => (
        <WallBlock
          key={index}
          box={box}
          exterior={showSiding}
          palette={palette}
          maps={maps}
        />
      ))}
      {openings.map((opening, index) => (
        <OpeningMesh key={index} opening={opening} palette={palette} />
      ))}
    </group>
  );
}

function WallBlock({
  box,
  exterior,
  palette,
  maps,
}: {
  box: { position: [number, number, number]; size: [number, number, number]; rotationY: number };
  exterior: boolean;
  palette: Palette;
  maps: Maps;
}) {
  const [length, height] = box.size;
  const map = useMemo(() => {
    const source = exterior ? maps.siding : maps.plaster;
    return repeatMap(source, Math.max(1, length / (exterior ? 4 : 7)), Math.max(1, height / (exterior ? 2.2 : 7)));
  }, [exterior, maps, length, height]);
  const bump = useMemo(
    () => (exterior ? null : repeatMap(maps.plasterBump, Math.max(1, length / 4), Math.max(1, height / 4))),
    [exterior, maps.plasterBump, length, height],
  );
  return (
    <mesh position={box.position} rotation={[0, box.rotationY, 0]} castShadow receiveShadow>
      <boxGeometry args={box.size} />
      <meshStandardMaterial
        map={map}
        bumpMap={bump ?? undefined}
        bumpScale={exterior ? 0 : 0.12}
        color={exterior ? palette.exterior : palette.plaster}
        roughness={exterior ? 0.82 : 0.92}
      />
    </mesh>
  );
}

function OpeningMesh({
  opening,
  palette,
}: {
  opening: {
    position: [number, number, number];
    rotationY: number;
    w: number;
    h: number;
    kind: "window" | "door" | "entry" | "cased";
  };
  palette: Palette;
}) {
  const { w, h, kind } = opening;
  const frame = kind === "window" ? palette.metal : palette.woodDeep;
  const trim = kind === "cased" ? 0.22 : 0.16;
  return (
    <group position={opening.position} rotation={[0, opening.rotationY, 0]}>
      {kind === "window" && (
        <mesh>
          <boxGeometry args={[w - trim, h - trim * 0.6, 0.05]} />
          <meshStandardMaterial color="#c5d0cb" transparent opacity={0.28} roughness={0.05} metalness={0.12} />
        </mesh>
      )}
      <mesh position={[-(w / 2) + trim / 2, 0, 0]} castShadow>
        <boxGeometry args={[trim, h, kind === "cased" ? 0.34 : 0.26]} />
        <meshStandardMaterial color={frame} roughness={0.45} metalness={kind === "window" ? 0.55 : 0.08} />
      </mesh>
      <mesh position={[w / 2 - trim / 2, 0, 0]} castShadow>
        <boxGeometry args={[trim, h, kind === "cased" ? 0.34 : 0.26]} />
        <meshStandardMaterial color={frame} roughness={0.45} metalness={kind === "window" ? 0.55 : 0.08} />
      </mesh>
      <mesh position={[0, h / 2 - trim / 2, 0]} castShadow>
        <boxGeometry args={[w, trim, kind === "cased" ? 0.34 : 0.26]} />
        <meshStandardMaterial color={frame} roughness={0.45} metalness={kind === "window" ? 0.55 : 0.08} />
      </mesh>
      {kind === "window" && (
        <>
          <mesh position={[0, -h / 2 + 0.06, 0.08]} castShadow>
            <boxGeometry args={[w + 0.15, 0.12, 0.36]} />
            <meshStandardMaterial color={palette.wood} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <boxGeometry args={[0.07, h - trim, 0.07]} />
            <meshStandardMaterial color={palette.metal} metalness={0.55} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <boxGeometry args={[w - trim, 0.07, 0.07]} />
            <meshStandardMaterial color={palette.metal} metalness={0.55} roughness={0.4} />
          </mesh>
        </>
      )}
      {(kind === "door" || kind === "entry") && (
        <mesh position={[0, -0.04, 0]} castShadow>
          <boxGeometry args={[w - 0.22, h - 0.12, 0.12]} />
          <meshStandardMaterial color={palette.woodDeep} roughness={0.62} />
        </mesh>
      )}
      {kind === "entry" && (
        <>
          <mesh position={[-0.45, 0.7, 0.07]}>
            <boxGeometry args={[0.7, 1.5, 0.03]} />
            <meshStandardMaterial color="#d5e0dc" transparent opacity={0.45} roughness={0.05} />
          </mesh>
          <mesh position={[0.45, 0.7, 0.07]}>
            <boxGeometry args={[0.7, 1.5, 0.03]} />
            <meshStandardMaterial color="#d5e0dc" transparent opacity={0.45} roughness={0.05} />
          </mesh>
          <mesh position={[0.95, 0, 0.1]}>
            <boxGeometry args={[0.08, 0.5, 0.08]} />
            <meshStandardMaterial color={palette.brass} metalness={0.8} roughness={0.3} />
          </mesh>
        </>
      )}
      {kind === "door" && (
        <mesh position={[w * 0.32, 0, 0.1]}>
          <boxGeometry args={[0.08, 0.45, 0.08]} />
          <meshStandardMaterial color={palette.metal} metalness={0.7} roughness={0.35} />
        </mesh>
      )}
    </group>
  );
}

function Bulkhead({ palette, mode }: { palette: Palette; mode: Mode }) {
  if (mode.floor === 1 && mode.view !== "exterior") return null;
  return (
    <mesh position={[11, 8.45, 20]} castShadow receiveShadow>
      <boxGeometry args={[22, 0.5, 0.36]} />
      <meshStandardMaterial color={palette.beams ? palette.beam : palette.plasterDeep} roughness={0.8} />
    </mesh>
  );
}

function LoftRail({ palette }: { palette: Palette }) {
  const wood = palette.posts !== "steel";
  const color = wood ? palette.woodDeep : palette.metal;
  return (
    <group>
      <Rail x1={15.2} z1={32.6} x2={18.8} z2={32.6} y={UPPER_Y} color={color} metal={!wood} />
      <Rail x1={18.8} z1={21} x2={18.8} z2={32.6} y={UPPER_Y} color={color} metal={!wood} />
    </group>
  );
}

function Rail({
  x1,
  z1,
  x2,
  z2,
  y,
  color,
  metal,
}: {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  y: number;
  color: string;
  metal: boolean;
}) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const rotationY = Math.atan2(-(z2 - z1) / len, (x2 - x1) / len);
  const posts = Math.max(2, Math.round(len / 0.85));
  return (
    <group position={[(x1 + x2) / 2, y, (z1 + z2) / 2]} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 3.05, 0]} castShadow>
        <boxGeometry args={[len, 0.12, 0.14]} />
        <meshStandardMaterial color={color} roughness={metal ? 0.35 : 0.7} metalness={metal ? 0.7 : 0} />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[len, 0.08, 0.08]} />
        <meshStandardMaterial color={color} roughness={0.6} metalness={metal ? 0.5 : 0} />
      </mesh>
      {Array.from({ length: posts }, (_, index) => {
        const x = -len / 2 + (index * len) / (posts - 1);
        return (
          <mesh key={index} position={[x, 1.55, 0]} castShadow>
            <boxGeometry args={[0.08, 3.1, 0.08]} />
            <meshStandardMaterial color={color} roughness={metal ? 0.4 : 0.72} metalness={metal ? 0.6 : 0} />
          </mesh>
        );
      })}
    </group>
  );
}

function Porch({ palette, maps }: { palette: Palette; maps: Maps }) {
  const postColor = palette.posts === "steel" ? palette.metal : palette.woodDeep;
  const xs = [6, 12.5, 19, 25.5, 32];
  return (
    <group>
      {xs.map((x) =>
        palette.posts === "round" ? (
          <mesh key={x} position={[x, 4.25, -6.9]} castShadow>
            <cylinderGeometry args={[0.32, 0.36, 8.5, 16]} />
            <meshStandardMaterial color={palette.plaster} roughness={0.9} />
          </mesh>
        ) : (
          <mesh key={x} position={[x, 4.25, -6.9]} castShadow>
            <boxGeometry args={[palette.posts === "steel" ? 0.28 : 0.62, 8.5, palette.posts === "steel" ? 0.28 : 0.62]} />
            <meshStandardMaterial
              color={postColor}
              roughness={palette.posts === "steel" ? 0.35 : 0.75}
              metalness={palette.posts === "steel" ? 0.75 : 0}
            />
          </mesh>
        ),
      )}
      <mesh position={[19, 8.35, -6.9]} castShadow>
        <boxGeometry args={[28.4, 0.48, 0.5]} />
        <meshStandardMaterial color={palette.posts === "steel" ? palette.metal : palette.woodDeep} roughness={0.6} />
      </mesh>
      <mesh position={[19, 8.55, -0.15]} castShadow>
        <boxGeometry args={[32, 0.42, 0.4]} />
        <meshStandardMaterial color={palette.woodDeep} roughness={0.7} />
      </mesh>
      <PorchRoof palette={palette} maps={maps} />
    </group>
  );
}

function PorchRoof({ palette, maps }: { palette: Palette; maps: Maps }) {
  const geometry = useMemo(() => roofSlab(2.4, 35.6, 0.15, -8.15, 8.85, 7.55), []);
  const map = useMemo(() => repeatMap(maps.shingle, 4, 2), [maps.shingle]);
  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial map={map} color={palette.roof} roughness={0.85} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Stair({ palette, showUpper }: { palette: Palette; showUpper: boolean }) {
  const risers = 15;
  const treads = 14;
  const rise = UPPER_Y / risers;
  const run = 11.6;
  const tread = run / treads;
  const z0 = 21;
  const x = 17;
  const width = 3.2;
  const railColor = palette.posts === "steel" ? palette.metal : palette.woodDeep;
  return (
    <group>
      {Array.from({ length: treads }, (_, index) => (
        <mesh
          key={index}
          position={[x, (index + 1) * rise - rise / 2, z0 + index * tread + tread / 2]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width, rise, tread + 0.02]} />
          <meshStandardMaterial color={index % 2 ? palette.wood : palette.woodDeep} roughness={0.72} />
        </mesh>
      ))}
      <mesh position={[x - width / 2 - 0.08, UPPER_Y / 2, z0 + run / 2]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.18, 0.18, 0.18]} />
        <meshStandardMaterial color={railColor} />
      </mesh>
      <SlopedRail
        x={x - width / 2}
        z={z0}
        run={run}
        rise={UPPER_Y}
        color={railColor}
        metal={palette.posts === "steel"}
      />
      {showUpper && (
        <mesh position={[x, UPPER_Y + 1.55, z0 + run - 0.2]} castShadow>
          <boxGeometry args={[0.12, 3.1, 0.12]} />
          <meshStandardMaterial color={railColor} metalness={palette.posts === "steel" ? 0.6 : 0} />
        </mesh>
      )}
    </group>
  );
}

function SlopedRail({
  x,
  z,
  run,
  rise,
  color,
  metal,
}: {
  x: number;
  z: number;
  run: number;
  rise: number;
  color: string;
  metal: boolean;
}) {
  const length = Math.hypot(run, rise);
  const angle = -Math.atan2(rise, run);
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, rise / 2 + 2.4 * Math.cos(Math.atan2(rise, run)), run / 2]} rotation={[angle, 0, 0]} castShadow>
        <boxGeometry args={[0.12, 0.12, length]} />
        <meshStandardMaterial color={color} roughness={metal ? 0.35 : 0.65} metalness={metal ? 0.7 : 0} />
      </mesh>
      {Array.from({ length: 8 }, (_, index) => {
        const t = index / 7;
        const zz = t * run;
        const yy = t * rise;
        return (
          <mesh key={index} position={[0, yy + 1.35, zz]} castShadow>
            <boxGeometry args={[0.07, 2.5, 0.07]} />
            <meshStandardMaterial color={color} metalness={metal ? 0.55 : 0} roughness={0.45} />
          </mesh>
        );
      })}
    </group>
  );
}

function Ceilings({
  palette,
  maps,
  showUpper,
}: {
  palette: Palette;
  maps: Maps;
  showUpper: boolean;
}) {
  const familyMap = useMemo(() => repeatMap(maps.grain, 4, 5), [maps.grain]);
  return (
    <group>
      <mesh position={[11, MAIN_H - 0.05, 10]} receiveShadow>
        <boxGeometry args={[22, 0.08, 20]} />
        <meshStandardMaterial
          map={palette.woodCeiling ? familyMap : undefined}
          color={palette.woodCeiling ? palette.ceiling : palette.plaster}
          roughness={0.9}
        />
      </mesh>
      <mesh position={[30, MAIN_H - 0.05, 10]} receiveShadow>
        <boxGeometry args={[16, 0.08, 20]} />
        <meshStandardMaterial color={palette.plaster} roughness={0.95} />
      </mesh>
      {!showUpper && (
        <>
          <mesh position={[7.5, MAIN_H - 0.05, 34]} receiveShadow>
            <boxGeometry args={[15, 0.08, 28]} />
            <meshStandardMaterial color={palette.plaster} roughness={0.95} />
          </mesh>
          <mesh position={[19, MAIN_H - 0.05, 34]} receiveShadow>
            <boxGeometry args={[8, 0.08, 28]} />
            <meshStandardMaterial color={palette.plaster} roughness={0.95} />
          </mesh>
          <mesh position={[30.5, MAIN_H - 0.05, 34]} receiveShadow>
            <boxGeometry args={[15, 0.08, 28]} />
            <meshStandardMaterial color={palette.plaster} roughness={0.95} />
          </mesh>
        </>
      )}
    </group>
  );
}

function Roof({ palette, maps }: { palette: Palette; maps: Maps }) {
  const geometry = useMemo(() => buildRoof(), []);
  const gables = useMemo(() => buildGables(), []);
  const map = useMemo(() => repeatMap(maps.shingle, 7, 5), [maps.shingle]);
  const siding = useMemo(() => repeatMap(maps.siding, 3, 2), [maps.siding]);
  return (
    <group>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial map={map} color={palette.roof} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={gables} castShadow receiveShadow>
        <meshStandardMaterial map={siding} color={palette.exterior} roughness={0.88} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function buildRoof() {
  const geo = new THREE.BufferGeometry();
  const positions: number[] = [];
  const indices: number[] = [];
  const add = (corners: number[][]) => {
    const start = positions.length / 3;
    for (const corner of corners) positions.push(corner[0], corner[1], corner[2]);
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
  };
  const frontRidge = MAIN_H + 4.4;
  const ridge = UPPER_CEIL + 5.2;
  thickGable(add, -0.8, 38.8, -0.8, 20.6, MAIN_H, frontRidge, 0.26);
  thickGable(add, -0.8, 38.8, 19.6, 48.8, UPPER_CEIL, ridge, 0.26);
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildGables() {
  const geo = new THREE.BufferGeometry();
  const positions: number[] = [];
  const indices: number[] = [];
  const addTri = (a: number[], b: number[], c: number[]) => {
    const start = positions.length / 3;
    for (const p of [a, b, c]) positions.push(p[0], p[1], p[2]);
    indices.push(start, start + 1, start + 2);
  };
  const frontRidge = MAIN_H + 4.4;
  const ridge = UPPER_CEIL + 5.2;
  addTri([-0.75, MAIN_H, -0.75], [38.75, MAIN_H, -0.75], [19, frontRidge, -0.75]);
  addTri([38.75, MAIN_H, 20.55], [-0.75, MAIN_H, 20.55], [19, frontRidge, 20.55]);
  addTri([-0.75, UPPER_CEIL, 19.65], [38.75, UPPER_CEIL, 19.65], [19, ridge, 19.65]);
  addTri([38.75, UPPER_CEIL, 48.75], [-0.75, UPPER_CEIL, 48.75], [19, ridge, 48.75]);
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function thickGable(
  add: (corners: number[][]) => void,
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  eave: number,
  ridge: number,
  depth: number,
) {
  const mid = (x0 + x1) / 2;
  thickQuad(add, [
    [x0, eave, z0],
    [mid, ridge, z0],
    [mid, ridge, z1],
    [x0, eave, z1],
  ], depth);
  thickQuad(add, [
    [mid, ridge, z0],
    [x1, eave, z0],
    [x1, eave, z1],
    [mid, ridge, z1],
  ], depth);
}

function thickQuad(add: (corners: number[][]) => void, corners: number[][], depth: number) {
  const [a, b, , d] = corners;
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const ad = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
  const n = [
    ab[1] * ad[2] - ab[2] * ad[1],
    ab[2] * ad[0] - ab[0] * ad[2],
    ab[0] * ad[1] - ab[1] * ad[0],
  ];
  const len = Math.hypot(n[0], n[1], n[2]) || 1;
  const o = n.map((value) => (value / len) * depth);
  const top = corners.map((p) => [p[0] + o[0], p[1] + o[1], p[2] + o[2]]);
  add(corners);
  add(top);
  for (let i = 0; i < 4; i += 1) {
    const j = (i + 1) % 4;
    add([corners[i], corners[j], top[j], top[i]]);
  }
}

function roofSlab(x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array([
    x0, y0, z0,
    x1, y0, z0,
    x1, y1, z1,
    x0, y1, z1,
  ]);
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.computeVertexNormals();
  return geo;
}
