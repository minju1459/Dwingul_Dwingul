// 섬의 지형 높이, 땅 종류, 부딪히는 물체 목록. 화면에서만 쓴다.
import { LAYOUT, WORLD } from "../../shared/constants";

export const SEA_Y = -0.45;
const R = WORLD.islandRadius;

/** 같은 씨앗이면 누구 화면에서든 같은 배치가 나오는 난수 */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** 각도별 섬 가장자리 반지름 (울퉁불퉁한 해안선) */
export const islandEdge = (a: number) =>
  R + 1.6 * Math.sin(3 * a + 0.4) + 1.1 * Math.sin(5 * a + 1.3) + 0.6 * Math.sin(9 * a);

export function heightAt(x: number, z: number): number {
  const d = Math.hypot(x, z);
  const e = islandEdge(Math.atan2(z, x));
  // 잔잔한 눈 둔덕 (광장은 평평하게)
  let h = (0.22 * Math.sin(x * 0.21) * Math.cos(z * 0.17) + 0.15 * Math.sin((x + z) * 0.31)) * smooth(9, 16, d);
  // 바다 보는 언덕
  const hill = LAYOUT.hill;
  const hd = Math.hypot(x - hill.x, z - hill.z);
  h += hill.h * smooth(0, 1, 1 - hd / hill.r) ** 1.2;
  // 해안으로 갈수록 낮아짐
  h -= 0.9 * smooth(e - 5, e, d);
  h -= 1.4 * smooth(e, e + 5, d);
  return h;
}

export type Ground = "snow" | "sand" | "grass" | "sea";

/** 눈이 녹아 풀이 드러난 곳 (고정 위치) */
const GRASS = [
  { x: -24, z: -2, r: 3.2 },
  { x: 25, z: 10, r: 3.6 },
  { x: -6, z: 25, r: 2.6 },
  { x: 14, z: 22, r: 2.4 },
  { x: -27, z: 16, r: 2.2 },
];

export function groundAt(x: number, z: number): Ground {
  const d = Math.hypot(x, z);
  const e = islandEdge(Math.atan2(z, x));
  if (d > e + 1.5) return "sea";
  if (d > e - 3) return "sand";
  for (const g of GRASS) {
    const wob = 0.6 * Math.sin(x * 1.3 + z * 0.7);
    if (Math.hypot(x - g.x, z - g.z) < g.r + wob) return "grass";
  }
  return "snow";
}

export type Collider = { x: number; z: number; r: number };
export type Pine = { x: number; z: number; s: number };
export type Rock = { x: number; z: number; s: number };

function farFromLayout(x: number, z: number, min: number) {
  const pts = [
    LAYOUT.tree,
    LAYOUT.fire,
    LAYOUT.cocoa,
    LAYOUT.sleigh,
    LAYOUT.pond,
    LAYOUT.bench,
    LAYOUT.mailbox,
    LAYOUT.musicBox,
    ...LAYOUT.cabins,
    ...LAYOUT.lamps,
  ];
  return pts.every((p) => Math.hypot(p.x - x, p.z - z) > min);
}

/** 소나무: 모닥불 뒤 숲 + 섬 가장자리 둘레 */
export const PINES: Pine[] = (() => {
  const r = rng(2026);
  const out: Pine[] = [];
  const ok = (x: number, z: number) => {
    const d = Math.hypot(x, z);
    const e = islandEdge(Math.atan2(z, x));
    return (
      d > 13 &&
      d < e - 4 &&
      farFromLayout(x, z, 4.2) &&
      Math.hypot(x - LAYOUT.fire.x, z - LAYOUT.fire.z) > 6 &&
      Math.hypot(x - LAYOUT.hill.x, z - LAYOUT.hill.z) > 9 &&
      out.every((p) => Math.hypot(p.x - x, p.z - z) > 2.6)
    );
  };
  // 모닥불 뒤 숲
  for (let i = 0; i < 260 && out.length < 26; i++) {
    const x = -32 + r() * 16;
    const z = -6 + r() * 30;
    if (ok(x, z)) out.push({ x, z, s: 0.8 + r() * 0.6 });
  }
  // 섬 둘레
  for (let i = 0; i < 900 && out.length < 70; i++) {
    const a = r() * Math.PI * 2;
    const d = 20 + r() * 16;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    if (ok(x, z)) out.push({ x, z, s: 0.7 + r() * 0.7 });
  }
  return out;
})();

export const ROCKS: Rock[] = (() => {
  const r = rng(77);
  const out: Rock[] = [];
  for (let i = 0; i < 400 && out.length < 14; i++) {
    const a = r() * Math.PI * 2;
    const e = islandEdge(a);
    const d = e - 3.5 + r() * 4;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    if (farFromLayout(x, z, 5) && out.every((p) => Math.hypot(p.x - x, p.z - z) > 6))
      out.push({ x, z, s: 0.6 + r() * 0.9 });
  }
  return out;
})();

export const COLLIDERS: Collider[] = [
  { ...LAYOUT.tree, r: 2.6 },
  { ...LAYOUT.fire, r: 1.3 },
  { x: LAYOUT.cocoa.x + 0.6, z: LAYOUT.cocoa.z, r: 1.7 },
  { ...LAYOUT.sleigh, r: 1.3 },
  { ...LAYOUT.mailbox, r: 0.35 },
  { ...LAYOUT.musicBox, r: 0.55 },
  ...LAYOUT.cabins.map((c) => ({ x: c.x, z: c.z, r: 3.1 })),
  ...LAYOUT.lamps.map((l) => ({ ...l, r: 0.3 })),
  ...PINES.map((p) => ({ x: p.x, z: p.z, r: 0.7 * p.s })),
  ...ROCKS.map((p) => ({ x: p.x, z: p.z, r: 0.8 * p.s })),
];

/** 원 충돌을 밀어내고, 섬 밖으로 못 나가게 한다. */
export function resolveMove(x: number, z: number, radius: number, extra: Collider[] = []) {
  let nx = x;
  let nz = z;
  for (const c of COLLIDERS.length ? [...COLLIDERS, ...extra] : extra) {
    const dx = nx - c.x;
    const dz = nz - c.z;
    const d = Math.hypot(dx, dz);
    const min = c.r + radius;
    if (d < min && d > 1e-4) {
      nx = c.x + (dx / d) * min;
      nz = c.z + (dz / d) * min;
    }
  }
  const d = Math.hypot(nx, nz);
  const lim = islandEdge(Math.atan2(nz, nx)) - 1.2;
  if (d > lim) {
    nx = (nx / d) * lim;
    nz = (nz / d) * lim;
  }
  return { x: nx, z: nz };
}
