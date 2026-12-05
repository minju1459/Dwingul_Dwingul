import PartySocket from "partysocket";
import { EMOTES, type EmoteId, PHRASES, WORLD } from "../../shared/constants";
import type { ClientMsg, ServerMsg } from "../../shared/protocol";
import { sfx } from "../audio/sound";
import { useGame } from "../store";
import { type Pose, rt } from "./runtime";

let socket: PartySocket | null = null;
let lastSent = "";
let lastSentAt = 0;

export function send(msg: ClientMsg) {
  if (socket && socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(msg));
}

/** 마을에 들어간다. 같은 이름의 마을에 있는 사람들과 연결된다. */
export function connect(village: string) {
  disconnect();
  const g = useGame.getState();
  g.set({
    conn: "connecting",
    roster: {},
    seats: {},
    snowmen: [],
    wishes: [],
    stats: null,
    myId: null,
  });
  rt.targets.clear();
  rt.shown.clear();

  const s = new PartySocket({ host: location.host, party: "village", room: village });
  socket = s;
  s.addEventListener("open", () => {
    const { profile } = useGame.getState();
    send({ t: "hello", name: profile.name, ch: profile.ch });
  });
  s.addEventListener("close", () => {
    if (socket === s && useGame.getState().conn !== "full") useGame.getState().set({ conn: "closed" });
  });
  s.addEventListener("message", (ev) => {
    if (typeof ev.data !== "string") return;
    let msg: ServerMsg;
    try {
      msg = JSON.parse(ev.data);
    } catch {
      return;
    }
    onMessage(msg);
  });
}

export function disconnect() {
  socket?.close();
  socket = null;
}

function setPose(id: string, p: Pose) {
  rt.targets.set(id, p);
  if (!rt.shown.has(id)) rt.shown.set(id, { ...p });
}

function onMessage(msg: ServerMsg) {
  const g = useGame.getState();
  switch (msg.t) {
    case "welcome": {
      const roster: Record<string, (typeof msg.players)[number]> = {};
      for (const p of msg.players) {
        roster[p.id] = p;
        if (p.id !== msg.you) setPose(p.id, p);
      }
      const me = msg.players.find((p) => p.id === msg.you);
      if (me) Object.assign(rt.me, { x: me.x, z: me.z, ry: me.ry });
      g.set({
        conn: "open",
        myId: msg.you,
        roster,
        snowmen: msg.snowmen,
        wishes: msg.wishes,
        stats: msg.stats,
        seats: msg.seats,
      });
      return;
    }
    case "join":
      setPose(msg.p.id, msg.p);
      g.set({ roster: { ...g.roster, [msg.p.id]: msg.p } });
      if (msg.p.id !== g.myId) g.toast(`${msg.p.name} 놀러 왔어요 👋`);
      return;
    case "leave": {
      const { [msg.id]: gone, ...rest } = g.roster;
      rt.targets.delete(msg.id);
      rt.shown.delete(msg.id);
      g.set({ roster: rest });
      if (gone) g.toast(`${gone.name} 집에 갔어요`);
      return;
    }
    case "moves":
      for (const [id, x, z, ry, anim, hold, ball] of msg.m) {
        if (id === g.myId) continue;
        setPose(id, { x, z, ry, anim, hold, ball });
      }
      return;
    case "emote": {
      const e = EMOTES.find((v) => v.id === msg.e);
      if (!e) return;
      rt.bubbles.set(msg.id, { kind: "emote", value: msg.e, until: performance.now() + 2600 });
      rt.bubbleVersion++;
      if (msg.id !== g.myId) sfx.pop();
      return;
    }
    case "say":
      rt.bubbles.set(msg.id, {
        kind: "say",
        value: PHRASES[msg.p] ?? "",
        until: performance.now() + 3400,
      });
      rt.bubbleVersion++;
      if (msg.id !== g.myId) sfx.pop();
      return;
    case "seats": {
      const mySeat = Object.entries(msg.seats).find(([, who]) => who === g.myId)?.[0] ?? null;
      g.set({ seats: msg.seats, mySeat });
      return;
    }
    case "stats":
      g.set({ stats: msg.stats });
      return;
    case "wish":
      g.set({ wishes: [...g.wishes, msg.w].slice(-WORLD.wishLimit) });
      if (msg.w.name !== g.profile.name) g.toast(`트리에 새 소원 하나 ✨`);
      sfx.chime();
      return;
    case "snowman": {
      const list = g.snowmen.filter((s) => s.id !== msg.s.id && s.id !== msg.removed);
      g.set({ snowmen: [...list, msg.s] });
      return;
    }
    case "throw":
      spawnProjectile(msg.id, msg.x, msg.z, msg.dx, msg.dz);
      return;
    case "hit": {
      const victim = g.roster[msg.id];
      const thrower = g.roster[msg.by];
      const pose = msg.id === g.myId ? rt.me : rt.shown.get(msg.id);
      if (pose) rt.bursts.push({ x: pose.x, y: 1, z: pose.z, born: performance.now() });
      if (msg.by === g.myId && victim) g.toast(`명중! ${victim.name} 맞혔어요`);
      if (msg.id !== g.myId && msg.by !== g.myId && victim && thrower) sfx.thud(0.3);
      return;
    }
    case "notice":
      g.toast(msg.text);
      return;
    case "full":
      g.set({ conn: "full" });
      disconnect();
      return;
  }
}

export function spawnProjectile(owner: string, x: number, z: number, dx: number, dz: number) {
  rt.projectiles.push({
    id: Math.random(),
    owner,
    x: x + dx * 0.6,
    y: 1.1,
    z: z + dz * 0.6,
    vx: dx * 15,
    vy: 4.2,
    vz: dz * 15,
    born: performance.now(),
  });
}

/** 내 위치를 0.1초마다 (바뀌었을 때만) 보낸다. */
export function sendPose() {
  const now = performance.now();
  if (now - lastSentAt < WORLD.moveSendMs) return;
  const m = rt.me;
  const r2 = (v: number) => Math.round(v * 100) / 100;
  const key = `${r2(m.x)},${r2(m.z)},${r2(m.ry)},${m.anim},${m.hold},${r2(m.ball)}`;
  if (key === lastSent && now - lastSentAt < 2000) return;
  lastSent = key;
  lastSentAt = now;
  send({
    t: "move",
    x: r2(m.x),
    z: r2(m.z),
    ry: r2(m.ry),
    anim: m.anim,
    hold: m.hold,
    ball: r2(m.ball),
  });
}

export const emote = (e: EmoteId) => send({ t: "emote", e });
export const say = (p: number) => send({ t: "say", p });
