import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import * as THREE from "three";
import type { Palette } from "../inspirations";
import {
  ROOMS,
  shotFor,
  type FloorMode,
  type Shot,
  type ViewMode,
} from "../plan";
import { UPPER_Y } from "../plan";
import type { Maps } from "../textures";
import { repeatMap } from "../textures";
import { House } from "./House";
import { Furniture } from "./Furniture";
import { Walker } from "./Walker";

export function Experience({
  palette,
  maps,
  floor,
  view,
  roomId,
  onSelect,
}: {
  palette: Palette;
  maps: Maps;
  floor: FloorMode;
  view: ViewMode;
  roomId: string;
  onSelect: (id: string) => void;
}) {
  const shot = shotFor(view, floor, roomId);
  const interior = view !== "exterior";
  const ground = useMemo(() => repeatMap(maps.ground, 18, 18), [maps.ground]);
  return (
    <>
      <color attach="background" args={[interior ? "#e6e1d6" : "#b9c6cf"]} />
      {interior ? null : <fog attach="fog" args={["#b9c6cf", 78, 150]} />}
      <hemisphereLight args={["#f4efe4", "#8a7560", 0.72]} />
      <ambientLight intensity={0.38} color="#fff3e6" />
      <Sun interior={interior} />
      <directionalLight position={interior ? [-18, 16, -10] : [30, 18, 24]} intensity={0.55} color="#f7f1e6" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[24, -0.04, 16]} receiveShadow>
        <planeGeometry args={[220, 220]} />
        <meshStandardMaterial map={ground} color="#cbb892" roughness={1} />
      </mesh>

      <House palette={palette} maps={maps} mode={{ floor, view }} />
      <Furniture palette={palette} maps={maps} floor={floor} view={view} />
      <Trees />

      {view !== "room" &&
        ROOMS.filter((room) => (floor === "all" ? room.floor === 0 : room.floor === floor) || view === "exterior").map(
        (room) => {
          const visible = view === "exterior" ? room.floor === 0 : floor === "all" ? true : room.floor === floor;
          if (!visible) return null;
          const y = room.floor === 1 ? UPPER_Y + 0.08 : 0.06;
          const selected = room.id === roomId && view === "overview";
          return (
            <group key={room.id}>
              <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[room.x + room.w / 2, y, room.z + room.d / 2]}
                onClick={(event) => {
                  event.stopPropagation();
                  onSelect(room.id);
                }}
                onPointerOver={() => {
                  document.body.style.cursor = "pointer";
                }}
                onPointerOut={() => {
                  document.body.style.cursor = "";
                }}
              >
                <planeGeometry args={[room.w * 0.92, room.d * 0.92]} />
                <meshBasicMaterial
                  color={palette.accent}
                  transparent
                  opacity={selected ? 0.28 : 0}
                  depthWrite={false}
                />
              </mesh>
              {view === "overview" && (
                <Text
                  position={[room.x + room.w / 2, y + 0.08, room.z + room.d / 2]}
                  rotation={[-Math.PI / 2, 0, 0]}
                  fontSize={Math.min(0.7, room.w * 0.085)}
                  color="#f7f3ec"
                  outlineWidth={0.035}
                  outlineColor="#2a241c"
                  anchorX="center"
                  anchorY="middle"
                  maxWidth={room.w * 0.82}
                >
                  {room.name}
                </Text>
              )}
            </group>
          );
        },
      )}

      {view === "room" ? (
        <Walker shot={shot} floorY={floor === 1 ? UPPER_Y : 0} />
      ) : (
        <>
          <CameraRig shot={shot} />
          <OrbitControls
            makeDefault
            target={shot.target}
            enableDamping
            dampingFactor={0.08}
            minDistance={6}
            maxDistance={90}
            minPolarAngle={0.18}
            maxPolarAngle={Math.PI / 2 + 0.28}
          />
        </>
      )}
    </>
  );
}

function Sun({ interior }: { interior: boolean }) {
  const light = useRef<THREE.DirectionalLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => {
    target.position.set(28, 4, 16);
    if (light.current) light.current.target = target;
  }, [target, interior]);
  return (
    <>
      <primitive object={target} />
      <directionalLight
        ref={light}
        position={interior ? [48, 32, 36] : [-18, 22, -28]}
        intensity={interior ? 2.6 : 2.8}
        color={interior ? "#fff0dc" : "#fff6e8"}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-42}
        shadow-camera-right={42}
        shadow-camera-top={42}
        shadow-camera-bottom={-42}
        shadow-camera-near={1}
        shadow-camera-far={110}
        shadow-bias={-0.00035}
      />
    </>
  );
}

function CameraRig({ shot }: { shot: Shot }) {
  const { camera, gl } = useThree();
  const controls = useThree((state) => state.controls) as { target: THREE.Vector3; update: () => void; enabled: boolean } | null;
  const destPos = useRef(new THREE.Vector3(...shot.position));
  const destTarget = useRef(new THREE.Vector3(...shot.target));
  const flying = useRef(0);
  const key = `${shot.position.join(",")}|${shot.target.join(",")}`;

  useEffect(() => {
    destPos.current.set(...shot.position);
    destTarget.current.set(...shot.target);
    flying.current = 1;
  }, [key, shot.position, shot.target]);

  useEffect(() => {
    const stop = () => {
      flying.current = 0;
    };
    gl.domElement.addEventListener("pointerdown", stop);
    return () => gl.domElement.removeEventListener("pointerdown", stop);
  }, [gl]);

  useFrame((_, delta) => {
    if (!controls || flying.current <= 0) return;
    const step = 1 - Math.pow(0.012, delta);
    camera.position.lerp(destPos.current, step);
    controls.target.lerp(destTarget.current, step);
    flying.current = Math.max(0, flying.current - delta / 1.15);
    controls.update();
  });

  return null;
}

function Trees() {
  const spots: [number, number, number, number][] = [
    [-12, 0, 8, 1.15],
    [-8, 0, 34, 0.9],
    [8, 0, -16, 0.85],
    [52, 0, -15, 1],
    [72, 0, 12, 1.2],
    [70, 0, 38, 1],
    [24, 0, 56, 1.05],
  ];
  return (
    <group>
      {spots.map(([x, , z, scale]) => (
        <Oak key={`${x}-${z}`} position={[x, 0, z]} scale={scale} />
      ))}
    </group>
  );
}

function Oak({ position, scale }: { position: [number, number, number]; scale: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 3.1, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.5, 6.2, 7]} />
        <meshStandardMaterial color="#5a4334" roughness={0.95} />
      </mesh>
      <mesh position={[0, 8, 0]} castShadow>
        <sphereGeometry args={[3.2, 14, 10]} />
        <meshStandardMaterial color="#6a7a50" roughness={1} />
      </mesh>
      <mesh position={[1.5, 7.2, 0.3]} castShadow>
        <sphereGeometry args={[2.1, 12, 8]} />
        <meshStandardMaterial color="#5d6c46" roughness={1} />
      </mesh>
      <mesh position={[-1.4, 7.5, -0.4]} castShadow>
        <sphereGeometry args={[2.2, 12, 8]} />
        <meshStandardMaterial color="#7d8b5c" roughness={1} />
      </mesh>
    </group>
  );
}
