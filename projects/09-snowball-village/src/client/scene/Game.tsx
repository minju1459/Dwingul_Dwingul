// 3D 마을 전체. 조명은 생성 이미지의 블루아워 톤(코발트 하늘, 보랏빛 눈 그늘, 주황 불빛)에 맞췄다.
import { AdaptiveDpr } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { Suspense, useEffect, useRef } from "react";
import * as THREE from "three";
import { LAYOUT } from "../../shared/constants";
import { rt } from "../lib/runtime";
import { useGame } from "../store";
import { Campfire } from "./Campfire";
import { Character } from "./Character";
import { Island, Sea, Sky } from "./Environment";
import { LocalPlayer, RemotePlayers } from "./Players";
import {
  Bench,
  Cabins,
  CocoaStand,
  Fences,
  Lamps,
  Mailbox,
  MusicBox,
  Pines,
  Pond,
  Presents,
  Rocks,
  Sleigh,
} from "./Props";
import { Footprints, Projectiles, Snowfall } from "./Snow";
import { Snowmen } from "./Snowmen";
import { WishTree } from "./Tree";

const npcPose = (x: number, z: number) => () => ({
  x,
  z,
  ry: 0,
  anim: "idle" as const,
  hold: null,
  ball: 0,
});
const santaPose = npcPose(LAYOUT.santa.x, LAYOUT.santa.z);
const rudolphPose = npcPose(LAYOUT.rudolph.x, LAYOUT.rudolph.z);

function World() {
  const wishes = useGame((s) => s.wishes);
  const snowmen = useGame((s) => s.snowmen);
  return (
    <>
      <color attach="background" args={["#1a2b66"]} />
      <fog attach="fog" args={["#3a4a8c", 38, 120]} />
      <Sky />
      <hemisphereLight args={["#9fb3ff", "#4b3f78", 1.15]} />
      <directionalLight
        position={[-30, 42, -18]}
        intensity={1.25}
        color="#c3cdff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-45}
        shadow-camera-right={45}
        shadow-camera-top={45}
        shadow-camera-bottom={-45}
        shadow-camera-far={120}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <Island />
      <Sea />
      <Pines />
      <Rocks />
      <Cabins />
      <Lamps />
      <CocoaStand />
      <Sleigh />
      <Mailbox />
      <MusicBox playing />
      <Bench />
      <Pond />
      <Fences />
      <Presents />
      <WishTree wishes={wishes} />
      <Campfire />
      <Snowmen list={snowmen} />
      <Footprints />
      <Projectiles />
      <Snowfall />
      <Character id="npc-santa" sprite="santa" name="산타 할아버지" height={1.7} pose={santaPose} />
      <Character id="npc-rudolph" sprite="rudolph" name="루돌프" height={1.35} pose={rudolphPose} />
      <RemotePlayers />
      <LocalPlayer />
    </>
  );
}

/** 마우스·손가락 드래그로 카메라 돌리기, 휠·두 손가락으로 거리 조절 */
function useCameraGestures(el: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const pointers = new Map<number, { x: number; y: number }>();
    let pinch = 0;
    const onDown = (e: PointerEvent) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      node.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      if (pointers.size === 1) {
        rt.cam.yaw -= (e.clientX - prev.x) * 0.006;
      } else if (pointers.size === 2) {
        const pts = [...pointers.values()];
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (pinch) rt.cam.dist = THREE.MathUtils.clamp(rt.cam.dist - (d - pinch) * 0.03, 4.5, 15);
        pinch = d;
      }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    };
    const onUp = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      pinch = 0;
    };
    const onWheel = (e: WheelEvent) => {
      rt.cam.dist = THREE.MathUtils.clamp(rt.cam.dist + e.deltaY * 0.01, 4.5, 15);
    };
    node.addEventListener("pointerdown", onDown);
    node.addEventListener("pointermove", onMove);
    node.addEventListener("pointerup", onUp);
    node.addEventListener("pointercancel", onUp);
    node.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      node.removeEventListener("pointerdown", onDown);
      node.removeEventListener("pointermove", onMove);
      node.removeEventListener("pointerup", onUp);
      node.removeEventListener("pointercancel", onUp);
      node.removeEventListener("wheel", onWheel);
    };
  }, [el]);
}

export function Game() {
  const wrap = useRef<HTMLDivElement>(null);
  useCameraGestures(wrap);
  return (
    <div ref={wrap} className="absolute inset-0 touch-none">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ fov: 50, near: 0.1, far: 600, position: [0, 6, 20] }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        <Suspense fallback={null}>
          <World />
          <EffectComposer>
            <Bloom mipmapBlur intensity={0.9} luminanceThreshold={0.95} luminanceSmoothing={0.2} />
            <Vignette eskil={false} offset={0.25} darkness={0.55} />
          </EffectComposer>
        </Suspense>
        <AdaptiveDpr pixelated={false} />
      </Canvas>
    </div>
  );
}
