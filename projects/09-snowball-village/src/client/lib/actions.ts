// 버튼·키보드가 같이 쓰는 행동들
import { type EmoteId, LAYOUT } from "../../shared/constants";
import { sfx } from "../audio/sound";
import { useGame } from "../store";
import { emote, send, spawnProjectile } from "./net";
import { rt } from "./runtime";

let lastThrow = 0;

export function doPrompt() {
  const g = useGame.getState();
  const p = g.prompt;
  if (!p || g.wishOpen) return;
  switch (p.kind) {
    case "sit": {
      const seat = LAYOUT.seats.find((s) => s.id === p.seat);
      if (!seat) return;
      send({ t: "sit", seat: seat.id });
      g.set({ mySeat: seat.id });
      Object.assign(rt.me, { x: seat.x, z: seat.z, ry: seat.ry, anim: "sit" });
      if (rt.me.hold === "ball") rt.me.hold = null;
      return;
    }
    case "stand":
      standUp();
      return;
    case "cocoa":
      rt.me.hold = "cocoa";
      rt.me.ball = 0;
      g.set({ sips: 0 });
      g.toast("코코아 받았어요 ☕ 홀짝홀짝");
      sfx.pop();
      return;
    case "sip": {
      const sips = g.sips + 1;
      sfx.sip();
      if (sips >= 5) {
        rt.me.hold = null;
        g.set({ sips: 0 });
        send({ t: "drink" });
        g.toast("다 마셨다! 속이 뜨끈해요");
        if (g.myId) rt.blush.set(g.myId, performance.now() + 8000);
      } else g.set({ sips });
      return;
    }
    case "wish":
      g.set({ wishOpen: true });
      return;
    case "music":
      sfx.bell();
      g.toast("🎵 오르골 돌아가는 중");
      return;
    case "roll":
      rt.me.hold = "ball";
      rt.me.ball = 0.22;
      sfx.pack();
      g.toast("눈 위를 걸어 봐요. 데굴데굴 커져요");
      return;
    case "place":
      send({ t: "place", x: ballPos().x, z: ballPos().z, r: rt.me.ball });
      rt.me.hold = null;
      rt.me.ball = 0;
      sfx.pack();
      return;
  }
}

export function ballPos() {
  const d = rt.me.ball + 0.45;
  return { x: rt.me.x + Math.sin(rt.me.ry) * d, z: rt.me.z + Math.cos(rt.me.ry) * d };
}

export function standUp() {
  const g = useGame.getState();
  if (!g.mySeat) return;
  send({ t: "stand" });
  g.set({ mySeat: null });
  rt.me.anim = "idle";
  rt.me.x += Math.sin(rt.me.ry) * 0.9;
  rt.me.z += Math.cos(rt.me.ry) * 0.9;
}

export function throwSnow() {
  const g = useGame.getState();
  const now = performance.now();
  if (!g.myId || g.mySeat || now - lastThrow < 500) return;
  lastThrow = now;
  const dx = Math.sin(rt.me.ry);
  const dz = Math.cos(rt.me.ry);
  spawnProjectile(g.myId, rt.me.x, rt.me.z, dx, dz);
  send({ t: "throw", x: rt.me.x, z: rt.me.z, dx, dz });
  emote("snow");
  sfx.whoosh();
}

export function doEmote(e: EmoteId) {
  if (e === "snow") {
    throwSnow();
    return;
  }
  emote(e);
  sfx.pop();
}
