// 플러시 인형 캐릭터: 생성 이미지를 카메라를 향하는 판(빌보드)에 붙이고,
// 걸을 때 통통 튀고 기우뚱하게 움직인다. 장면 조명을 그대로 받아서 모닥불 앞에선 주황빛이 돈다.
import { Html, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { EMOTES } from "../../shared/constants";
import type { Pose } from "../lib/runtime";
import { rt } from "../lib/runtime";
import { heightAt } from "../lib/world";
import { EmoteSticker } from "../ui/emotes";
import { flat, SNOW } from "./materials";

export const SPRITES = {
  bori: "/characters/bori.png",
  somi: "/characters/somi.png",
  kongkong: "/characters/kongkong.png",
  gyuli: "/characters/gyuli.png",
  santa: "/characters/santa.png",
  rudolph: "/characters/rudolph.png",
} as const;
export type SpriteId = keyof typeof SPRITES;

useTexture.preload(Object.values(SPRITES));

const shadowGeo = new THREE.CircleGeometry(0.5, 16).rotateX(-Math.PI / 2);
const shadowMat = new THREE.MeshBasicMaterial({
  color: "#0b1030",
  transparent: true,
  opacity: 0.28,
  depthWrite: false,
});

type Props = {
  id: string;
  sprite: SpriteId;
  name?: string;
  isMe?: boolean;
  height?: number;
  /** 매 프레임 위치를 돌려주는 함수 */
  pose: () => Pose | undefined;
};

export function Character({ id, sprite, name, isMe, height = 1.55, pose }: Props) {
  const tex = useTexture(SPRITES[sprite]);
  const { camera } = useThree();
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const mug = useRef<THREE.Group>(null);
  const ball = useRef<THREE.Mesh>(null);
  const flip = useRef(1);
  const last = useRef(new THREE.Vector3());
  const phase = useRef(Math.random() * 10);
  const [bubble, setBubble] = useState<{ kind: "emote" | "say"; value: string } | null>(null);
  const seenVersion = useRef(-1);

  const mat = useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      roughness: 1,
      metalness: 0,
      emissive: new THREE.Color("#3a3f66"),
      emissiveMap: tex,
      emissiveIntensity: 0.35,
    });
  }, [tex]);
  const img = tex.image as { width: number; height: number } | undefined;
  const aspect = img ? img.width / img.height : 0.6;
  const w = height * aspect;
  const camRight = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, dt) => {
    const p = pose();
    const g = root.current;
    if (!p || !g || !body.current) return;
    const gy = heightAt(p.x, p.z);
    g.position.set(p.x, gy, p.z);

    // 카메라 쪽으로 돌리기 (세로축만)
    const face = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
    body.current.rotation.y = face;

    // 이동 방향이 화면 왼쪽이면 좌우 뒤집기
    const moved = new THREE.Vector3(p.x - last.current.x, 0, p.z - last.current.z);
    last.current.set(p.x, 0, p.z);
    camRight.set(Math.cos(face), 0, -Math.sin(face));
    const side = moved.dot(camRight);
    if (Math.abs(side) > 0.004) flip.current = side > 0 ? 1 : -1;

    const t = clock.elapsedTime + phase.current;
    const walking = p.anim === "walk" || p.anim === "run";
    const speed = p.anim === "run" ? 15 : 10;
    const hop = walking ? Math.abs(Math.sin(t * speed)) * 0.13 : Math.sin(t * 2) * 0.015;
    const squash = walking ? 1 - Math.abs(Math.cos(t * speed)) * 0.06 : 1 + Math.sin(t * 2) * 0.012;
    const sit = p.anim === "sit";
    const sprite = body.current.children[0] as THREE.Mesh;
    sprite.position.y = (sit ? 0.42 : 0) + hop + (height * squash) / 2;
    sprite.scale.set(flip.current * (2 - squash), squash, 1);
    sprite.rotation.z = walking ? Math.sin(t * speed * 0.5) * 0.07 : Math.sin(t * 1.3) * 0.02;

    // 들고 있는 코코아 컵 (화면 기준 오른쪽 아래)
    if (mug.current) {
      mug.current.visible = p.hold === "cocoa";
      mug.current.position.set(w * 0.32, (sit ? 0.42 : 0) + height * 0.38 + hop, 0.12);
    }
    // 앞에 굴리는 눈덩이
    if (ball.current) {
      const show = p.hold === "ball" && p.ball > 0.05;
      ball.current.visible = show;
      if (show) {
        const r = p.ball;
        const d = r + 0.45;
        const bx = p.x + Math.sin(p.ry) * d;
        const bz = p.z + Math.cos(p.ry) * d;
        ball.current.position.set(bx - p.x, heightAt(bx, bz) - gy + r * 0.92, bz - p.z);
        ball.current.scale.setScalar(r);
        if (walking) ball.current.rotation.x += (dt * (p.anim === "run" ? 6 : 4)) / Math.max(0.3, r);
        ball.current.rotation.y = p.ry;
      }
    }

    // 말풍선 (변경이 있을 때만 다시 그림)
    if (seenVersion.current !== rt.bubbleVersion || bubble) {
      seenVersion.current = rt.bubbleVersion;
      const b = rt.bubbles.get(id);
      const live = b && b.until > performance.now() ? b : null;
      if ((live?.value ?? null) !== (bubble?.value ?? null))
        setBubble(live ? { kind: live.kind, value: live.value } : null);
    }
  });

  const emote = bubble?.kind === "emote" ? EMOTES.find((e) => e.id === bubble.value) : null;

  return (
    <group ref={root}>
      <mesh geometry={shadowGeo} material={shadowMat} position={[0, 0.03, 0]} scale={[w * 1.2, 1, w * 0.9]} />
      <group ref={body}>
        <mesh material={mat} castShadow>
          <planeGeometry args={[w, height]} />
        </mesh>
        <group ref={mug} visible={false}>
          <mesh material={flat("#efe6d6")}>
            <cylinderGeometry args={[0.1, 0.09, 0.2, 7]} />
          </mesh>
          <mesh material={flat("#5b3523")} position={[0, 0.095, 0]}>
            <cylinderGeometry args={[0.085, 0.085, 0.015, 7]} />
          </mesh>
          <mesh material={flat("#efe6d6")} position={[0.1, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.05, 0.018, 4, 8]} />
          </mesh>
        </group>
      </group>
      <mesh ref={ball} material={flat(SNOW)} visible={false} castShadow>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      {(name || bubble) && (
        <Html position={[0, height + 0.45, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <div className="flex flex-col items-center gap-1">
            {bubble && (
              <div className={`bubble pop-in ${emote ? "rounded-full! p-1!" : ""}`}>
                {emote ? <EmoteSticker id={emote.id} size={34} /> : bubble.value}
              </div>
            )}
            {name && <div className={`nametag ${isMe ? "nametag-me" : ""}`}>{name}</div>}
          </div>
        </Html>
      )}
    </group>
  );
}
