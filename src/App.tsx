import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { Experience } from "./scene/Experience";
import { makeMaps, type Maps } from "./textures";
import { ORDER, PALETTES, roomBlurb, type InspirationId } from "./inspirations";
import { ROOMS, type FloorMode, type ViewMode } from "./plan";

const INITIAL_MAPS = makeMaps();

export default function App() {
  const [style, setStyle] = useState<InspirationId>("rustic");
  const [floor, setFloor] = useState<FloorMode>(0);
  const [view, setView] = useState<ViewMode>("room");
  const [roomId, setRoomId] = useState("family");
  const [sheetsOpen, setSheetsOpen] = useState(false);
  const [maps] = useState<Maps>(INITIAL_MAPS);
  const palette = PALETTES[style];
  const room = ROOMS.find((item) => item.id === roomId) ?? ROOMS[1];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "1") setStyle("rustic");
      if (event.key === "2") setStyle("pale");
      if (event.key === "3") setStyle("clay");
      if (event.key === "Escape") setSheetsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const captureView = () => {
    const canvas = document.querySelector("canvas");
    if (!canvas) return;
    const request = canvas.requestPointerLock();
    void Promise.resolve(request).catch(() => {});
  };

  const selectRoom = (id: string) => {
    const next = ROOMS.find((item) => item.id === id);
    if (!next) return;
    setRoomId(id);
    setFloor(next.floor);
    setView("room");
    captureView();
  };

  const showMain = () => {
    setFloor(0);
    setView("overview");
    if (room.floor !== 0) setRoomId("family");
  };
  const showUpper = () => {
    setFloor(1);
    setView("overview");
    if (room.floor !== 1) setRoomId("landing");
  };
  const showHouse = () => {
    setFloor("all");
    setView("exterior");
  };
  const toggleInside = () => {
    if (view === "exterior") {
      setFloor(room.floor);
      setView("room");
      captureView();
      return;
    }
    const next = view === "room" ? "overview" : "room";
    setView(next);
    if (next === "room") captureView();
    else if (document.pointerLockElement) document.exitPointerLock();
  };

  const railRooms = ROOMS.filter((item) => item.floor === (floor === 1 ? 1 : 0));

  return (
    <div className="app">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [20.5, 5.7, 17.5], fov: 40, near: 0.1, far: 220 }}
        gl={{ antialias: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.12;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
        }}
      >
        <Suspense fallback={null}>
          <Experience
            palette={palette}
            maps={maps}
            floor={floor}
            view={view}
            roomId={roomId}
            onSelect={selectRoom}
          />
        </Suspense>
      </Canvas>

      <div className="hud">
        <aside className="panel">
          <p className="eyebrow">Proposed interiors</p>
          <h1>Leiva House</h1>
          <p className="address">
            Leiva residence
            <br />
            10835 Ciervo Trail Way, Arroyo Grande
          </p>

          <p className="label">Inspirations</p>
          <div className="styles">
            {ORDER.map((id) => {
              const item = PALETTES[id];
              const active = id === style;
              return (
                <button
                  key={id}
                  className={active ? "style style--on" : "style"}
                  onClick={() => setStyle(id)}
                  aria-pressed={active}
                >
                  <span className="style__index">{item.index}</span>
                  <span>
                    <span className="style__name">{item.name}</span>
                    <span className="style__epithet">{item.epithet}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <p className="thesis">{palette.thesis}</p>

          <div className="roomcard">
            <p className="label">{room.floor === 1 ? "Upper floor" : "Main floor"}</p>
            <h2>{room.name}</h2>
            <p>{roomBlurb(style, room.id)}</p>
          </div>

          <div className="swatches">
            {palette.swatches.map((swatch) => (
              <div key={swatch.name} className="swatch">
                <span style={{ background: swatch.color }} />
                {swatch.name}
              </div>
            ))}
          </div>
          <ul className="notes">
            {palette.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>

          <div className="panel__foot">
            <button className="textlink" onClick={() => setSheetsOpen(true)}>
              View sheets A-2 and A-3
            </button>
            <p>
              Concept model read from the Edmar drawings. Rooms are simplified so they can be walked — this is not the
              construction set. Keys 1–3 switch the inspiration.
            </p>
          </div>
        </aside>

        <div className="topbar">
          <div className="segment">
            <button className={floor === 0 && view !== "exterior" ? "on" : ""} onClick={showMain}>
              Main floor
            </button>
            <button className={floor === 1 && view !== "exterior" ? "on" : ""} onClick={showUpper}>
              Upper floor
            </button>
            <button className={view === "exterior" ? "on" : ""} onClick={showHouse}>
              Whole house
            </button>
          </div>
          <button className="ghost" onClick={toggleInside}>
            {view === "room" ? "Show layout" : "Step inside"}
          </button>
        </div>

        <div className="rail">
          {railRooms.map((item) => (
            <button
              key={item.id}
              className={item.id === roomId && view !== "exterior" ? "on" : ""}
              onClick={() => selectRoom(item.id)}
            >
              {item.name}
            </button>
          ))}
        </div>

        <p className="hint">
          {view === "room"
            ? "Move the mouse to look · click once to capture · Esc returns the cursor · WASD to glide · Space up · Shift down · Ctrl faster"
            : "Drag to look around · scroll to zoom · click a room"}
        </p>
        {view === "room" && <div className="reticle" />}
      </div>

      {sheetsOpen && (
        <div className="sheets" onClick={() => setSheetsOpen(false)}>
          <div className="sheets__card" onClick={(event) => event.stopPropagation()}>
            <header>
              <div>
                <p className="eyebrow">Source drawings</p>
                <h2>Edmar · additions and renovation</h2>
              </div>
              <button onClick={() => setSheetsOpen(false)}>Close</button>
            </header>
            <figure>
              <img src="/sheets/a2-plans.jpg" alt="Sheet A-2, proposed upper and lower floor plans" />
              <figcaption>A-2 · Upper and lower floor plans, door and window schedules</figcaption>
            </figure>
            <figure>
              <img src="/sheets/a3-elevations.jpg" alt="Sheet A-3, elevations, sections, and details" />
              <figcaption>A-3 · Elevations, sections, and window details. Front is north.</figcaption>
            </figure>
          </div>
        </div>
      )}
    </div>
  );
}
