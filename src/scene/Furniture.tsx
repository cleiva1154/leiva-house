import { useMemo } from "react";
import type { Texture } from "three";
import { RoundedBox } from "@react-three/drei";
import type { Palette } from "../inspirations";
import { UPPER_Y, type FloorMode, type ViewMode } from "../plan";
import type { Maps } from "../textures";
import { repeatMap } from "../textures";

export function Furniture({
  palette,
  maps,
  floor,
  view,
}: {
  palette: Palette;
  maps: Maps;
  floor: FloorMode;
  view: ViewMode;
}) {
  const main = view === "exterior" || floor !== 1;
  const upper = view === "exterior" || floor !== 0;
  return (
    <group>
      <group position={[21, 0, 0.35]} rotation={[0, -Math.PI / 2, 0]}>
        <FamilyRoom palette={palette} maps={maps} view={view} />
      </group>
      {main && <PorchFurniture palette={palette} maps={maps} />}
      {main && <Kitchen palette={palette} />}
      {main && <Dining palette={palette} />}
      {main && <LowerBedroom palette={palette} />}
      {main && <LowerBath palette={palette} />}
      {main && <MasterBath palette={palette} />}
      {main && <RearBedroom palette={palette} />}
      {main && <Office palette={palette} />}
      {main && <Foyer palette={palette} />}
      {upper && <Landing palette={palette} />}
      {upper && <PrimaryBedroom palette={palette} />}
      {upper && <PrimaryBath palette={palette} />}
      {upper && <UpperBedroom palette={palette} />}
      {upper && <UpperBath palette={palette} />}
      {upper && <Laundry palette={palette} />}
    </group>
  );
}

function Box({
  position,
  size,
  color,
  rotation = [0, 0, 0],
  roughness = 0.78,
  metalness = 0,
  emissive,
  emissiveIntensity = 0,
  map,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  rotation?: [number, number, number];
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  map?: Texture;
}) {
  const [thin, mid] = [...size].sort((a, b) => a - b);
  const radius = Math.min(0.07, mid * 0.08, thin * 0.45);
  const material = (
    <meshStandardMaterial
      color={color}
      map={map}
      roughness={roughness}
      metalness={metalness}
      emissive={emissive ?? "#000000"}
      emissiveIntensity={emissiveIntensity}
    />
  );
  if (mid < 0.4 || radius < 0.015) {
    return (
      <mesh position={position} rotation={rotation} castShadow receiveShadow>
        <boxGeometry args={size} />
        {material}
      </mesh>
    );
  }
  return (
    <RoundedBox args={size} radius={radius} smoothness={2} position={position} rotation={rotation} castShadow receiveShadow>
      {material}
    </RoundedBox>
  );
}

function FamilyRoom({ palette, maps, view }: { palette: Palette; maps: Maps; view: ViewMode }) {
  return (
    <group>
      <Fireplace palette={palette} maps={maps} />
      {palette.beams &&
        view === "room" &&
        [5, 10, 15].map((z) => (
          <Box key={z} position={[9, 8.35, z]} size={[16, 0.48, 0.42]} color={palette.beam} roughness={0.86} />
        ))}
      <Rug x={5.2} z={5.2} w={14} d={13.6} y={0.02} color={palette.rug} />
      <Sofa position={[14.6, 0, 11.2]} rotationY={Math.PI / 2} palette={palette} maps={maps} />
      <Chair position={[8.6, 0, 6.2]} rotationY={-0.85} palette={palette} maps={maps} />
      <Chair position={[8.8, 0, 16.4]} rotationY={0.7} palette={palette} maps={maps} />
      <CoffeeTable position={[10.4, 0, 11.2]} palette={palette} />
      <Box position={[12.2, 0.7, 15.2]} size={[2.2, 0.7, 1.5]} color={palette.leather} map={maps.fabric} roughness={0.8} />
      <FloorLamp position={[18.2, 0, 7.4]} palette={palette} />
      <Sideboard position={[15.2, 0, 3.2]} palette={palette} />
      <Plant position={[6.2, 0, 19.2]} palette={palette} />
      {palette.curtain && (
        <>
          <Curtain x={0.4} z={3.2} w={1.4} h={6.2} y={4.5} color={palette.fabric} axis="z" />
          <Curtain x={0.4} z={6.4} w={1.4} h={6.2} y={4.5} color={palette.fabric} axis="z" />
        </>
      )}
      <Art position={[8, 4.8, 20.4]} size={[2.6, 3.2, 0.08]} palette={palette} maps={maps} />
      <Pendant position={[12.4, 7.5, 11.4]} palette={palette} />
      <pointLight position={[4.2, 4.6, 11.2]} color="#ff8a45" intensity={palette.fireplace === "stone" ? 22 : 10} distance={12} decay={2} />
    </group>
  );
}

function StoneMass({
  position,
  size,
  color,
  map,
  bump,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  map?: Texture;
  bump?: Texture;
}) {
  return (
    <RoundedBox args={size} radius={0.06} smoothness={2} position={position} castShadow receiveShadow>
      <meshStandardMaterial map={map} bumpMap={bump} bumpScale={0.4} color={color} roughness={0.94} />
    </RoundedBox>
  );
}

function Fireplace({ palette, maps }: { palette: Palette; maps: Maps }) {
  const stone = palette.fireplace === "stone";
  const surround = stone ? palette.stone : palette.fireplace === "tile" ? "#c47a52" : palette.plasterDeep;
  const deep = stone ? palette.stoneDeep : palette.plasterDeep;
  const stoneMap = useMemo(() => (stone ? repeatMap(maps.stone, 1.15, 1.6) : undefined), [maps.stone, stone]);
  const stoneBump = useMemo(() => (stone ? repeatMap(maps.plasterBump, 1.15, 1.6) : undefined), [maps.plasterBump, stone]);
  return (
    <group position={[0.15, 0, 11.3]}>
      <Box position={[1.15, 0.12, 0]} size={[2.4, 0.24, 6.6]} color={deep} roughness={0.95} map={stoneMap} />
      <StoneMass position={[0.55, 2.45, -1.85]} size={[1.15, 4.5, 2.15]} color={surround} map={stoneMap} bump={stoneBump} />
      <StoneMass position={[0.55, 2.45, 1.85]} size={[1.15, 4.5, 2.15]} color={surround} map={stoneMap} bump={stoneBump} />
      <StoneMass position={[0.55, 3.42, 0]} size={[1.15, 2.55, 2.35]} color={surround} map={stoneMap} bump={stoneBump} />
      <Box position={[0.42, 1.28, 0]} size={[0.7, 1.7, 1.35]} color="#1a1210" roughness={1} />
      <Box position={[0.72, 1.22, 0]} size={[0.2, 1.35, 1.15]} color="#ff6a2c" roughness={1} emissive="#ff6a2c" emissiveIntensity={palette.fireplace === "stone" ? 0.9 : 0.4} />
      <Box position={[1.15, 4.85, 0]} size={[1.15, 0.22, 6.3]} color={palette.woodDeep} roughness={0.68} />
      {palette.fireplace === "stone" && (
        <group position={[1.7, 0.35, 2.55]}>
          {[0, 1, 2, 3].map((index) => (
            <Box
              key={index}
              position={[0, 0.12 + index * 0.16, (index % 2) * 0.08]}
              size={[0.7, 0.14, 0.28 + (index % 3) * 0.08]}
              color={index % 2 ? "#6a4a32" : "#4e3424"}
              roughness={0.9}
            />
          ))}
        </group>
      )}
    </group>
  );
}

function Sofa({
  position,
  rotationY,
  palette,
  maps,
}: {
  position: [number, number, number];
  rotationY: number;
  palette: Palette;
  maps: Maps;
}) {
  const cover = palette.id === "pale" ? palette.fabric : palette.leather;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Box position={[0, 0.38, 0.12]} size={[7.4, 0.32, 2.95]} color={palette.woodDeep} roughness={0.6} />
      <Box position={[0, 0.92, 0]} size={[6.8, 0.42, 2.4]} color={cover} map={maps.fabric} roughness={0.88} />
      {[-2.15, 0, 2.15].map((x) => (
        <Box key={x} position={[x, 1.18, -0.2]} size={[2.05, 0.26, 1.65]} color={cover} map={maps.fabric} roughness={0.9} />
      ))}
      <Box position={[0, 1.72, 1.08]} size={[6.9, 1.2, 0.46]} color={cover} map={maps.fabric} roughness={0.9} />
      <Box position={[-3.38, 1.15, 0]} size={[0.46, 1.4, 2.5]} color={cover} map={maps.fabric} roughness={0.9} />
      <Box position={[3.38, 1.15, 0]} size={[0.46, 1.4, 2.5]} color={cover} map={maps.fabric} roughness={0.9} />
      <Box position={[-1.45, 1.52, -0.42]} size={[1.25, 0.42, 0.78]} color={palette.fabric} map={maps.fabric} />
      <Box position={[0.55, 1.5, -0.48]} size={[1.35, 0.38, 0.82]} color={palette.accent} />
      {palette.id === "rustic" && (
        <Box position={[2.35, 1.28, 0.05]} size={[1.55, 0.14, 1.65]} color="#7d4a32" rotation={[0.2, 0.35, 0.15]} />
      )}
    </group>
  );
}

function Chair({
  position,
  rotationY,
  palette,
  maps,
}: {
  position: [number, number, number];
  rotationY: number;
  palette: Palette;
  maps: Maps;
}) {
  const cover = palette.id === "rustic" ? palette.fabric : palette.leather;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Box position={[0, 0.95, -0.05]} size={[2.05, 0.36, 1.9]} color={cover} map={maps.fabric} roughness={0.88} />
      <Box position={[0, 1.75, 0.78]} size={[2.05, 1.2, 0.32]} color={cover} map={maps.fabric} roughness={0.9} />
      <Box position={[-0.95, 1.15, 0.05]} size={[0.16, 0.7, 1.5]} color={palette.woodDeep} />
      <Box position={[0.95, 1.15, 0.05]} size={[0.16, 0.7, 1.5]} color={palette.woodDeep} />
      <Box position={[-0.85, 0.45, 0.7]} size={[0.12, 0.9, 0.12]} color={palette.woodDeep} />
      <Box position={[0.85, 0.45, 0.7]} size={[0.12, 0.9, 0.12]} color={palette.woodDeep} />
      <Box position={[-0.85, 0.45, -0.7]} size={[0.12, 0.9, 0.12]} color={palette.woodDeep} />
      <Box position={[0.85, 0.45, -0.7]} size={[0.12, 0.9, 0.12]} color={palette.woodDeep} />
    </group>
  );
}

function CoffeeTable({ position, palette }: { position: [number, number, number]; palette: Palette }) {
  return (
    <group position={position}>
      <Box position={[0, 1.05, 0]} size={[3.6, 0.14, 2]} color={palette.wood} roughness={0.55} />
      <Box position={[-1.5, 0.52, -0.75]} size={[0.16, 1.04, 0.16]} color={palette.woodDeep} />
      <Box position={[1.5, 0.52, -0.75]} size={[0.16, 1.04, 0.16]} color={palette.woodDeep} />
      <Box position={[-1.5, 0.52, 0.75]} size={[0.16, 1.04, 0.16]} color={palette.woodDeep} />
      <Box position={[1.5, 0.52, 0.75]} size={[0.16, 1.04, 0.16]} color={palette.woodDeep} />
      <Box position={[-0.6, 1.18, 0.15]} size={[0.7, 0.08, 0.5]} color={palette.id === "clay" ? "#f3e6d4" : "#f7f1e6"} />
      <Box position={[0.45, 1.16, -0.1]} size={[0.55, 0.12, 0.4]} color={palette.woodDeep} />
    </group>
  );
}

function Sideboard({ position, palette }: { position: [number, number, number]; palette: Palette }) {
  return (
    <group position={position}>
      <Box position={[0, 1.15, 0]} size={[4.4, 2.3, 1.3]} color={palette.woodDeep} roughness={0.7} />
      <Box position={[0, 2.34, 0]} size={[4.6, 0.1, 1.45]} color={palette.wood} />
      <Box position={[-0.9, 2.7, 0]} size={[0.35, 0.55, 0.3]} color={palette.accent} />
      <Box position={[0.2, 2.85, 0]} size={[0.3, 0.85, 0.28]} color={palette.fabric} />
      <Box position={[1.1, 2.6, 0]} size={[0.7, 0.35, 0.4]} color={palette.stone} />
    </group>
  );
}

function Kitchen({ palette }: { palette: Palette }) {
  return (
    <group>
      <Box position={[36.3, 1.45, 9]} size={[2.1, 2.9, 12]} color={palette.cabinet} roughness={0.72} />
      <Box position={[36.25, 3.02, 9]} size={[2.3, 0.12, 12.2]} color={palette.stone} roughness={0.4} />
      <Box position={[37.2, 4.3, 6.2]} size={[0.08, 2.4, 3.2]} color={palette.fireplace === "tile" ? "#c4653e" : palette.stoneDeep} />
      <Box position={[36.4, 5.5, 6.2]} size={[1.5, 2.6, 2.4]} color={palette.plasterDeep} roughness={0.9} />
      <Box position={[36.5, 2.2, 6.2]} size={[1.5, 0.2, 2.2]} color="#1c1c1c" metalness={0.4} roughness={0.4} />
      <Box position={[29.2, 1.45, 11.5]} size={[6.2, 2.9, 2.6]} color={palette.cabinet} />
      <Box position={[29.2, 3.0, 11.5]} size={[6.5, 0.14, 2.85]} color={palette.stone} roughness={0.35} />
      {[10.2, 11.5, 12.8].map((z) => (
        <Stool key={z} position={[26.4, 0, z]} palette={palette} />
      ))}
      <mesh position={[28.2, 3.18, 11.2]} castShadow>
        <cylinderGeometry args={[0.32, 0.26, 0.14, 18]} />
        <meshStandardMaterial color={palette.accent} roughness={0.45} />
      </mesh>
      <Box position={[30.4, 3.12, 12.1]} size={[1.15, 0.06, 0.72]} color={palette.wood} roughness={0.5} />
      <Box position={[36.2, 6.2, 14.2]} size={[0.7, 0.12, 2.2]} color={palette.wood} />
      <Box position={[36.2, 6.55, 13.6]} size={[0.45, 0.55, 0.45]} color={palette.white} />
      <Box position={[36.2, 6.5, 14.8]} size={[0.4, 0.4, 0.4]} color={palette.accent} />
      <Pendant position={[29.2, 6.4, 11.5]} palette={palette} />
      <pointLight position={[29, 6.2, 11.5]} color="#ffe0b8" intensity={10} distance={10} decay={2} />
    </group>
  );
}

function Stool({ position, palette }: { position: [number, number, number]; palette: Palette }) {
  return (
    <group position={position}>
      <mesh position={[0, 2.08, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.55, 0.12, 20]} />
        <meshStandardMaterial color={palette.wood} roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.02, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 1.95, 10]} />
        <meshStandardMaterial color={palette.metal} metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.32, 0.035, 8, 16]} />
        <meshStandardMaterial color={palette.metal} metalness={0.65} roughness={0.35} />
      </mesh>
    </group>
  );
}

function Dining({ palette }: { palette: Palette }) {
  return (
    <group position={[32, 0, 17.2]}>
      <Rug x={-4.2} z={-2.6} w={8.4} d={5.2} y={0.02} color={palette.rug} />
      <Box position={[0, 2.5, 0]} size={[7.2, 0.16, 3.3]} color={palette.wood} roughness={0.55} />
      <Box position={[-3.2, 1.25, -1.2]} size={[0.22, 2.5, 0.22]} color={palette.woodDeep} />
      <Box position={[3.2, 1.25, -1.2]} size={[0.22, 2.5, 0.22]} color={palette.woodDeep} />
      <Box position={[-3.2, 1.25, 1.2]} size={[0.22, 2.5, 0.22]} color={palette.woodDeep} />
      <Box position={[3.2, 1.25, 1.2]} size={[0.22, 2.5, 0.22]} color={palette.woodDeep} />
      {[-2.2, 0, 2.2].map((x) => (
        <DiningChair key={`n${x}`} position={[x, 0, -2.35]} rotationY={Math.PI} palette={palette} />
      ))}
      {[-2.2, 0, 2.2].map((x) => (
        <DiningChair key={`s${x}`} position={[x, 0, 2.35]} rotationY={0} palette={palette} />
      ))}
      <mesh position={[0, 2.7, 0]} castShadow>
        <sphereGeometry args={[0.28, 16, 12]} />
        <meshStandardMaterial color={palette.accent} roughness={0.45} />
      </mesh>
      <Pendant position={[0, 6.6, 0]} palette={palette} />
      <pointLight position={[0, 5.8, 0]} color="#ffd7a8" intensity={8} distance={8} decay={2} />
    </group>
  );
}

function DiningChair({
  position,
  rotationY,
  palette,
}: {
  position: [number, number, number];
  rotationY: number;
  palette: Palette;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Box position={[0, 1.55, 0]} size={[1.28, 0.14, 1.22]} color={palette.id === "pale" ? palette.fabric : palette.leather} />
      <Box position={[0, 2.28, 0.48]} size={[1.28, 1.2, 0.12]} color={palette.woodDeep} />
      <Box position={[-0.5, 0.75, -0.42]} size={[0.09, 1.5, 0.09]} color={palette.woodDeep} />
      <Box position={[0.5, 0.75, -0.42]} size={[0.09, 1.5, 0.09]} color={palette.woodDeep} />
      <Box position={[-0.5, 0.75, 0.42]} size={[0.09, 1.5, 0.09]} color={palette.woodDeep} />
      <Box position={[0.5, 0.75, 0.42]} size={[0.09, 1.5, 0.09]} color={palette.woodDeep} />
    </group>
  );
}

function Bed({
  position,
  palette,
  quilt,
}: {
  position: [number, number, number];
  palette: Palette;
  quilt?: string;
}) {
  return (
    <group position={position}>
      <Box position={[0, 0.55, 3.5]} size={[5.6, 0.55, 7.1]} color={palette.woodDeep} roughness={0.62} />
      <Box position={[0, 1.05, 3.7]} size={[5.15, 0.42, 6.15]} color={quilt ?? palette.fabric} roughness={0.9} />
      <Box position={[0, 1.18, 6.15]} size={[5.15, 0.22, 1.15]} color={palette.accent} />
      <Box position={[0, 1.85, 0.15]} size={[5.8, 2.7, 0.22]} color={palette.woodDeep} />
      <Box position={[0, 0.85, 6.85]} size={[5.6, 0.9, 0.16]} color={palette.woodDeep} />
      <Box position={[-1.15, 1.48, 1.05]} size={[1.55, 0.32, 0.85]} color={palette.white} />
      <Box position={[1.15, 1.5, 1.15]} size={[1.55, 0.3, 0.82]} color={palette.fabric} />
      <Box position={[0, 0.55, 7.55]} size={[4.2, 0.7, 1.15]} color={palette.leather} roughness={0.75} />
    </group>
  );
}

function Nightstand({ position, palette }: { position: [number, number, number]; palette: Palette }) {
  return (
    <group position={position}>
      <Box position={[0, 0.85, 0]} size={[1.45, 1.45, 1.25]} color={palette.wood} />
      <mesh position={[0, 2.15, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 0.55, 10]} />
        <meshStandardMaterial color={palette.brass} metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[0, 2.55, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.38, 0.42, 16, 1, true]} />
        <meshStandardMaterial color={palette.fabric} roughness={0.85} side={2} emissive="#ffd8b0" emissiveIntensity={0.25} />
      </mesh>
      <pointLight position={[0, 2.4, 0]} color="#ffd2a4" intensity={3} distance={5} decay={2} />
    </group>
  );
}

function LowerBedroom({ palette }: { palette: Palette }) {
  return (
    <group>
      <Rug x={24.2} z={37.2} w={12} d={8.5} y={0.02} color={palette.rug} />
      <Bed position={[30.5, 0, 37.2]} palette={palette} />
      <Nightstand position={[26.6, 0, 37.8]} palette={palette} />
      <Nightstand position={[34.4, 0, 37.8]} palette={palette} />
      <Box position={[36.4, 1.4, 43]} size={[1.2, 2.8, 2.6]} color={palette.woodDeep} />
    </group>
  );
}

function PrimaryBedroom({ palette }: { palette: Palette }) {
  const y = UPPER_Y;
  return (
    <group>
      <Rug x={1.4} z={23} w={11} d={10} y={y + 0.02} color={palette.rug} />
      <group position={[0, y, 0]}>
        <Bed position={[7, 0, 23.2]} palette={palette} quilt={palette.id === "rustic" ? "#efe3d0" : undefined} />
        <Nightstand position={[3.4, 0, 23.8]} palette={palette} />
        <Nightstand position={[10.6, 0, 23.8]} palette={palette} />
      </group>
      {palette.curtain && (
        <>
          <Curtain x={0.35} z={26} w={1.2} h={6.2} y={y + 4.8} color={palette.fabric} axis="z" />
          <Curtain x={0.35} z={30} w={1.2} h={6.2} y={y + 4.8} color={palette.fabric} axis="z" />
        </>
      )}
    </group>
  );
}

function Bath({ origin, palette }: { origin: [number, number, number]; palette: Palette }) {
  return (
    <group position={origin}>
      <Box position={[2.2, 1.15, 1.1]} size={[3.6, 2.3, 1.6]} color={palette.cabinet} />
      <Box position={[2.2, 2.38, 1.1]} size={[3.8, 0.12, 1.75]} color={palette.stone} roughness={0.35} />
      <mesh position={[2.2, 2.6, 1.1]} castShadow>
        <cylinderGeometry args={[0.42, 0.36, 0.28, 16]} />
        <meshStandardMaterial color={palette.white} roughness={0.25} />
      </mesh>
      <Box position={[2.2, 3.5, 0.28]} size={[2.4, 1.8, 0.06]} color="#d5ddd8" metalness={0.85} roughness={0.08} />
      <Box position={[6.2, 1.05, 3.2]} size={[4.6, 1.7, 2.2]} color={palette.white} roughness={0.35} />
      <Box position={[0.8, 1.2, 3.4]} size={[1.3, 2.3, 1.5]} color={palette.white} />
    </group>
  );
}

function LowerBath({ palette }: { palette: Palette }) {
  return <Bath origin={[24.6, 0, 29.2]} palette={palette} />;
}

function MasterBath({ palette }: { palette: Palette }) {
  return <Bath origin={[1.2, 0, 37.4]} palette={palette} />;
}

function PrimaryBath({ palette }: { palette: Palette }) {
  return <Bath origin={[1.2, UPPER_Y, 37.4]} palette={palette} />;
}

function UpperBath({ palette }: { palette: Palette }) {
  return (
    <group position={[24.2, UPPER_Y, 37.6]}>
      <Box position={[1.6, 1.15, 1.2]} size={[2.6, 2.3, 1.5]} color={palette.cabinet} />
      <Box position={[1.6, 2.36, 1.2]} size={[2.8, 0.1, 1.65]} color={palette.stone} />
      <Box position={[1.6, 3.4, 0.3]} size={[1.8, 1.4, 0.05]} color="#d5ddd8" metalness={0.8} roughness={0.1} />
      <Box position={[4.2, 1.15, 6]} size={[1.2, 2.2, 1.4]} color={palette.white} />
    </group>
  );
}

function RearBedroom({ palette }: { palette: Palette }) {
  return (
    <group>
      <Rug x={1.2} z={21.6} w={12} d={12} y={0.02} color={palette.rug} />
      <Bed position={[7.2, 0, 22]} palette={palette} quilt={palette.fabric} />
      <Nightstand position={[3.4, 0, 22.6]} palette={palette} />
      <Nightstand position={[11, 0, 22.6]} palette={palette} />
    </group>
  );
}

function UpperBedroom({ palette }: { palette: Palette }) {
  return (
    <group position={[0, UPPER_Y, 0]}>
      <Rug x={24.2} z={23} w={11} d={9} y={0.02} color={palette.rug} />
      <Bed position={[30, 0, 23.2]} palette={palette} />
      <Box position={[35.2, 1.3, 33.4]} size={[2.4, 2.5, 1.2]} color={palette.wood} />
      <Box position={[35.6, 2.7, 33.2]} size={[0.3, 0.5, 0.3]} color={palette.brass} metalness={0.6} />
    </group>
  );
}

function Laundry({ palette }: { palette: Palette }) {
  return (
    <group position={[32.2, UPPER_Y, 39]}>
      <Box position={[1.4, 1.7, 0.8]} size={[2.2, 3.2, 2.2]} color={palette.white} roughness={0.45} />
      <Box position={[3.7, 1.7, 0.8]} size={[2.2, 3.2, 2.2]} color={palette.white} roughness={0.45} />
      <Box position={[2.55, 3.45, 0.7]} size={[5, 0.16, 2.3]} color={palette.stone} />
      <Box position={[2.55, 4.6, 0.35]} size={[4.6, 0.12, 1.1]} color={palette.cabinet} />
      <Box position={[1.6, 5.05, 0.35]} size={[0.8, 0.5, 0.7]} color={palette.wood} />
      <Box position={[3.2, 5.1, 0.35]} size={[0.9, 0.55, 0.7]} color={palette.accent} />
    </group>
  );
}

function Office({ palette }: { palette: Palette }) {
  return (
    <group>
      <Box position={[31.5, 1.22, 22.2]} size={[5.2, 0.14, 2.2]} color={palette.wood} roughness={0.55} />
      <Box position={[29.4, 0.6, 21.3]} size={[0.14, 1.2, 0.14]} color={palette.woodDeep} />
      <Box position={[33.6, 0.6, 21.3]} size={[0.14, 1.2, 0.14]} color={palette.woodDeep} />
      <Box position={[29.4, 0.6, 23.1]} size={[0.14, 1.2, 0.14]} color={palette.woodDeep} />
      <Box position={[33.6, 0.6, 23.1]} size={[0.14, 1.2, 0.14]} color={palette.woodDeep} />
      <Box position={[35.8, 1.35, 25.4]} size={[1.5, 2.6, 2.4]} color={palette.woodDeep} />
    </group>
  );
}

function Foyer({ palette }: { palette: Palette }) {
  return (
    <group position={[16.6, 0, 4.2]}>
      <Box position={[0, 1.25, 0]} size={[3.4, 2.4, 1.15]} color={palette.woodDeep} />
      <Box position={[0, 2.5, 0]} size={[3.6, 0.12, 1.3]} color={palette.wood} />
      <Box position={[0, 3.15, 0.05]} size={[1.6, 1.1, 0.08]} color={palette.accent} />
      <Box position={[-0.7, 2.85, 0.15]} size={[0.35, 0.45, 0.35]} color={palette.white} />
    </group>
  );
}

function Landing({ palette }: { palette: Palette }) {
  return (
    <group position={[16.8, UPPER_Y, 34.2]}>
      <Box position={[0, 1.15, 0]} size={[3.6, 1.5, 1.3]} color={palette.id === "pale" ? palette.fabric : palette.woodDeep} />
      <Box position={[0, 2.05, 0]} size={[3.7, 0.2, 1.4]} color={palette.leather} />
      <Box position={[1.5, 1.15, 1.1]} size={[0.45, 0.7, 0.45]} color={palette.accent} />
    </group>
  );
}

function PorchFurniture({ palette, maps }: { palette: Palette; maps: Maps }) {
  return (
    <group>
      <Chair position={[12, 0, -4.2]} rotationY={0.35} palette={palette} maps={maps} />
      <Chair position={[24, 0, -4.3]} rotationY={-0.4} palette={palette} maps={maps} />
      <Box position={[18, 1.15, -4.5]} size={[1.6, 0.12, 1.6]} color={palette.wood} />
      <Box position={[17.2, 0.58, -3.8]} size={[0.12, 1.16, 0.12]} color={palette.woodDeep} />
      <Box position={[18.8, 0.58, -3.8]} size={[0.12, 1.16, 0.12]} color={palette.woodDeep} />
      <Box position={[17.2, 0.58, -5.2]} size={[0.12, 1.16, 0.12]} color={palette.woodDeep} />
      <Box position={[18.8, 0.58, -5.2]} size={[0.12, 1.16, 0.12]} color={palette.woodDeep} />
      {palette.id === "clay" && <Plant position={[8, 0, -2.4]} palette={palette} />}
    </group>
  );
}

function Plant({ position, palette }: { position: [number, number, number]; palette: Palette }) {
  const pot = palette.id === "clay" ? "#c4653e" : palette.id === "pale" ? "#ece8e1" : "#6d4a30";
  return (
    <group position={position}>
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.34, 1.3, 12]} />
        <meshStandardMaterial color={pot} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.9, 0]} castShadow>
        <sphereGeometry args={[0.85, 14, 12]} />
        <meshStandardMaterial color={palette.id === "pale" ? "#9aa892" : "#5f6b45"} roughness={1} />
      </mesh>
    </group>
  );
}

function Pendant({ position, palette }: { position: [number, number, number]; palette: Palette }) {
  if (palette.pendant === "paper") {
    return (
      <group position={position}>
        <mesh castShadow>
          <coneGeometry args={[0.85, 1.1, 18, 1, true]} />
          <meshStandardMaterial color={palette.fabric} roughness={0.9} side={2} />
        </mesh>
        <pointLight position={[0, -0.3, 0]} color="#fff1dc" intensity={4} distance={6} decay={2} />
      </group>
    );
  }
  if (palette.pendant === "ceramic") {
    return (
      <group position={position}>
        <mesh castShadow>
          <sphereGeometry args={[0.55, 18, 14]} />
          <meshStandardMaterial color="#e7d3bf" roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.16, 0.22, 0.3, 12]} />
          <meshStandardMaterial color={palette.accent} roughness={0.5} />
        </mesh>
      </group>
    );
  }
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[1.15, 0.045, 8, 28]} />
        <meshStandardMaterial color={palette.metal} metalness={0.75} roughness={0.35} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((index) => {
        const angle = (index / 6) * Math.PI * 2;
        return (
          <mesh key={index} position={[Math.cos(angle) * 1.15, -0.18, Math.sin(angle) * 1.15]}>
            <cylinderGeometry args={[0.05, 0.05, 0.32, 8]} />
            <meshStandardMaterial color="#f3e2c4" emissive="#ffb060" emissiveIntensity={0.6} />
          </mesh>
        );
      })}
    </group>
  );
}

function Art({
  position,
  size,
  palette,
  maps,
}: {
  position: [number, number, number];
  size: [number, number, number];
  palette: Palette;
  maps: Maps;
}) {
  return (
    <group position={position}>
      <Box position={[0, 0, -0.04]} size={[size[0] + 0.28, size[1] + 0.28, 0.08]} color={palette.woodDeep} />
      <mesh position={[0, 0, 0.02]} castShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial map={maps.art[palette.id]} roughness={0.85} />
      </mesh>
    </group>
  );
}

function Curtain({
  x,
  z,
  w,
  h,
  y,
  color,
  axis,
}: {
  x: number;
  z: number;
  w: number;
  h: number;
  y: number;
  color: string;
  axis: "x" | "z";
}) {
  const folds = 5;
  return (
    <group>
      {Array.from({ length: folds }, (_, index) => {
        const t = index / (folds - 1);
        const wave = index % 2 === 0 ? 0.06 : -0.02;
        const span = w / folds;
        const along = (t - 0.5) * w;
        const position: [number, number, number] =
          axis === "x" ? [x + along, y, z + wave] : [x + wave, y, z + along];
        const size: [number, number, number] = axis === "x" ? [span * 0.92, h, 0.07] : [0.07, h, span * 0.92];
        return <Box key={index} position={position} size={size} color={color} roughness={0.95} />;
      })}
    </group>
  );
}

function Rug({
  x,
  z,
  w,
  d,
  y,
  color,
}: {
  x: number;
  z: number;
  w: number;
  d: number;
  y: number;
  color: string;
}) {
  return (
    <group>
      <mesh position={[x + w / 2, y - 0.004, z + d / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[w + 0.35, d + 0.35]} />
        <meshStandardMaterial color="#3a2a1c" roughness={1} />
      </mesh>
      <mesh position={[x + w / 2, y, z + d / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial color={color} roughness={0.96} />
      </mesh>
    </group>
  );
}

function FloorLamp({ position, palette }: { position: [number, number, number]; palette: Palette }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <cylinderGeometry args={[0.38, 0.42, 0.08, 16]} />
        <meshStandardMaterial color={palette.metal} metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0, 2.35, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.045, 4.5, 8]} />
        <meshStandardMaterial color={palette.metal} metalness={0.65} roughness={0.4} />
      </mesh>
      <mesh position={[0, 4.55, 0]} castShadow>
        <coneGeometry args={[0.48, 0.72, 18, 1, true]} />
        <meshStandardMaterial color={palette.fabric} roughness={0.85} side={2} emissive="#ffe2c0" emissiveIntensity={0.18} />
      </mesh>
      <pointLight position={[0, 4.2, 0]} color="#ffe1b8" intensity={7} distance={9} decay={2} />
    </group>
  );
}

