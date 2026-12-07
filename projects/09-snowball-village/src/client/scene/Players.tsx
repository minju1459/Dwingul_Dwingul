// 나(조작 + 카메라 + 가까운 행동 찾기)와 다른 사람들(부드럽게 따라가기)
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { CHARACTERS, LAYOUT } from "../../shared/constants";
import { setFireVolume, sfx } from "../audio/sound";
import { standUp } from "../lib/actions";
import { keys } from "../lib/input";
import { sendPose } from "../lib/net";
import { rt } from "../lib/runtime";
import { groundAt, heightAt, resolveMove } from "../lib/world";
import { type Prompt, useGame } from "../store";
import { Character } from "./Character";

const WALK = 3.4;
const RUN = 6.2;

function findPrompt(): Prompt | null {
  const g = useGame.getState();
  const me = rt.me;
  if (g.mySeat) return { kind: "stand", label: "일어나기" };
  if (me.hold === "cocoa") return { kind: "sip", label: `홀짝 ${g.sips}/5` };
  if (me.hold === "ball") return { kind: "place", label: me.ball > 0.5 ? "여기 내려놓기" : "살포시 놓기" };
  let best: { d: number; p: Prompt } | null = null;
  const consider = (d: number, max: number, p: Prompt) => {
    if (d < max && (!best || d < best.d)) best = { d, p };
  };
  for (const s of LAYOUT.seats) {
    if (g.seats[s.id]) continue;
    const label = s.area === "fire" ? "불멍하기" : s.area === "bench" ? "바다 보기" : "앉기";
    consider(Math.hypot(me.x - s.x, me.z - s.z), 1.5, { kind: "sit", seat: s.id, label });
  }
  consider(Math.hypot(me.x - LAYOUT.cocoa.x, me.z - LAYOUT.cocoa.z), 3.6, {
    kind: "cocoa",
    label: "코코아 받기",
  });
  consider(Math.hypot(me.x - LAYOUT.tree.x, me.z - LAYOUT.tree.z), 5.2, {
    kind: "wish",
    label: "소원 걸기",
  });
  consider(Math.hypot(me.x - LAYOUT.musicBox.x, me.z - LAYOUT.musicBox.z), 1.8, {
    kind: "music",
    label: "태엽 감기",
  });
  const found = best as { d: number; p: Prompt } | null;
  if (found) return found.p;
  if (groundAt(me.x, me.z) === "snow") return { kind: "roll", label: "눈덩이 굴리기" };
  return null;
}

export function LocalPlayer() {
  const { camera } = useThree();
  const profile = useGame((s) => s.profile);
  const myId = useGame((s) => s.myId);
  const stepDist = useRef(0);
  const side = useRef(1);
  const promptTimer = useRef(0);
  const camTarget = useRef(new THREE.Vector3());
  const lookTarget = useRef(new THREE.Vector3());
  const lookSmooth = useRef(new THREE.Vector3(0, 1, 10));

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const g = useGame.getState();
    const me = rt.me;
    const k = keys.axis();
    const ix = THREE.MathUtils.clamp(k.x + rt.input.x, -1, 1);
    const iy = THREE.MathUtils.clamp(k.y + rt.input.y, -1, 1);
    const mag = Math.min(1, Math.hypot(ix, iy));
    const yaw = rt.cam.yaw;
    const seat = g.mySeat ? LAYOUT.seats.find((s) => s.id === g.mySeat) : null;

    if (seat) {
      Object.assign(me, { x: seat.x, z: seat.z, ry: seat.ry, anim: "sit" });
      if (mag > 0.5 && !g.wishOpen) standUp();
    } else if (mag > 0.08 && !g.wishOpen) {
      // 카메라 기준 앞/옆
      const fx = -Math.sin(yaw);
      const fz = -Math.cos(yaw);
      const rx = Math.cos(yaw);
      const rz = -Math.sin(yaw);
      let dx = fx * iy + rx * ix;
      let dz = fz * iy + rz * ix;
      const len = Math.hypot(dx, dz) || 1;
      dx /= len;
      dz /= len;
      const running = k.run || rt.input.run || mag > 0.92;
      let speed = (running ? RUN : WALK) * Math.max(0.35, mag);
      if (me.hold === "ball") speed *= Math.max(0.5, 1 - me.ball * 0.28);
      const extra = g.snowmen.map((s) => ({ x: s.x, z: s.z, r: s.parts[0] * 0.95 }));
      const next = resolveMove(me.x + dx * speed * dt, me.z + dz * speed * dt, 0.35, extra);
      const moved = Math.hypot(next.x - me.x, next.z - me.z);
      me.x = next.x;
      me.z = next.z;
      // 부드럽게 방향 돌리기
      const target = Math.atan2(dx, dz);
      let diff = target - me.ry;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      me.ry += diff * Math.min(1, dt * 12);
      me.anim = running ? "run" : "walk";
      // 발자국과 발소리
      stepDist.current += moved;
      if (stepDist.current > 0.55) {
        stepDist.current = 0;
        side.current *= -1;
        rt.stepQueue.push({ x: me.x, z: me.z, ry: me.ry, side: side.current });
        if (groundAt(me.x, me.z) === "snow") sfx.step();
      }
      // 굴리는 눈덩이는 눈 위를 지날수록 커진다 (클수록 천천히)
      if (me.hold === "ball" && groundAt(me.x, me.z) === "snow") {
        me.ball = Math.min(1.7, me.ball + (moved * 0.05) / (1 + me.ball * 1.4));
      }
    } else if (me.anim !== "sit") {
      me.anim = "idle";
    }

    // 가까운 행동 찾기 (0.15초마다)
    promptTimer.current -= dt;
    if (promptTimer.current <= 0) {
      promptTimer.current = 0.15;
      const p = findPrompt();
      const cur = g.prompt;
      if (p?.kind !== cur?.kind || p?.label !== cur?.label) g.set({ prompt: p });
    }

    // 카메라
    const gy = heightAt(me.x, me.z);
    if (seat && seat.area === "fire") {
      // 불멍: 의자 뒤에서 모닥불을 바라본다
      const fx = LAYOUT.fire.x;
      const fz = LAYOUT.fire.z;
      const dx = seat.x - fx;
      const dz = seat.z - fz;
      const d = Math.hypot(dx, dz) || 1;
      camTarget.current.set(seat.x + (dx / d) * 2.6, gy + 1.75, seat.z + (dz / d) * 2.6);
      lookTarget.current.set(fx, heightAt(fx, fz) + 0.9, fz);
    } else if (seat && seat.area === "bench") {
      camTarget.current.set(seat.x, gy + 2.0, seat.z + 3.2);
      lookTarget.current.set(seat.x, gy + 0.6, seat.z - 20);
    } else {
      const dist = rt.cam.dist;
      camTarget.current.set(me.x + Math.sin(yaw) * dist, gy + 2.2 + dist * 0.32, me.z + Math.cos(yaw) * dist);
      lookTarget.current.set(me.x, gy + 1.1, me.z);
    }
    const lerp = 1 - Math.exp(-dt * (seat ? 2.2 : 7));
    camera.position.lerp(camTarget.current, lerp);
    lookSmooth.current.lerp(lookTarget.current, lerp);
    camera.lookAt(lookSmooth.current);

    // 모닥불 소리는 가까울수록 크게
    const fd = Math.hypot(me.x - LAYOUT.fire.x, me.z - LAYOUT.fire.z);
    setFireVolume(Math.max(0, 1 - fd / 16) ** 1.5);

    sendPose();
  });

  if (!myId) return null;
  return <Character id={myId} sprite={profile.ch} name={profile.name} isMe pose={() => rt.me} />;
}

/** 다른 사람들: 서버가 알려 준 위치를 부드럽게 따라간다 */
export function RemotePlayers() {
  const roster = useGame((s) => s.roster);
  const myId = useGame((s) => s.myId);
  const steps = useRef(new Map<string, number>());
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const a = 1 - Math.exp(-dt * 10);
    for (const [id, t] of rt.targets) {
      const s = rt.shown.get(id);
      if (!s) continue;
      const px = s.x;
      const pz = s.z;
      s.x += (t.x - s.x) * a;
      s.z += (t.z - s.z) * a;
      let diff = t.ry - s.ry;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      s.ry += diff * a;
      s.anim = t.anim;
      s.hold = t.hold;
      s.ball += (t.ball - s.ball) * a;
      const d = (steps.current.get(id) ?? 0) + Math.hypot(s.x - px, s.z - pz);
      if (d > 0.55) {
        rt.stepQueue.push({ x: s.x, z: s.z, ry: s.ry, side: Math.random() > 0.5 ? 1 : -1 });
        steps.current.set(id, 0);
      } else steps.current.set(id, d);
    }
  });
  return (
    <group>
      {Object.values(roster)
        .filter((p) => p.id !== myId)
        .map((p) => (
          <Character
            key={p.id}
            id={p.id}
            sprite={CHARACTERS.some((c) => c.id === p.ch) ? p.ch : "bori"}
            name={p.name}
            pose={() => rt.shown.get(p.id)}
          />
        ))}
    </group>
  );
}
