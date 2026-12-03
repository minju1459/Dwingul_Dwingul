// 서버가 받은 값을 검사·정리하는 순수 함수들 (테스트하기 쉽게 따로 둔다).
import { WORLD } from "./constants";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const num = (v: unknown, lo: number, hi: number, fallback = 0) =>
  typeof v === "number" && Number.isFinite(v) ? clamp(v, lo, hi) : fallback;

// 제어 문자, 폭 없는 문자, 방향 표시 문자 (코드 포인트로 만들어 소스에 보이지 않는 문자가 섞이지 않게 한다)
const INVISIBLE = new RegExp(
  `${[
    [0x00, 0x1f],
    [0x7f, 0x9f],
    [0x200b, 0x200f],
    [0x2028, 0x202e],
    [0x2060, 0x206f],
    [0xfeff, 0xfeff],
  ]
    .map(([a, b]) => `\\u${a.toString(16).padStart(4, "0")}-\\u${b.toString(16).padStart(4, "0")}`)
    .reduce((acc, r) => acc + r, "[")}]`,
  "g",
);

/** 보이지 않는 문자·제어 문자를 지우고 공백을 정리한다. */
export function cleanText(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  return v.replace(INVISIBLE, "").replace(/\s+/g, " ").trim().slice(0, max);
}

export const cleanName = (v: unknown) => cleanText(v, 12) || "눈송이";

/** 한국 시간 기준 날짜 (YYYY-MM-DD) */
export function kstDate(now = Date.now()): string {
  return new Date(now + 9 * 3600_000).toISOString().slice(0, 10);
}

/**
 * 눈덩이를 놓을 때: 가까이 있는 더 큰 눈덩이 위에 올릴 수 있으면 그 눈사람의 index를 돌려준다.
 * 규칙: 맨 윗덩이보다 작아야 하고, 3단까지만, 가로 거리가 아래 덩이 반지름 + 0.6 안쪽.
 */
export function findStackTarget(
  list: { x: number; z: number; parts: number[] }[],
  x: number,
  z: number,
  r: number,
): number {
  let best = -1;
  let bestD = Number.POSITIVE_INFINITY;
  list.forEach((s, i) => {
    if (s.parts.length >= 3) return;
    const top = s.parts[s.parts.length - 1];
    if (r >= top * 0.98) return;
    const d = Math.hypot(s.x - x, s.z - z);
    if (d < s.parts[0] + r + 0.6 && d < bestD) {
      best = i;
      bestD = d;
    }
  });
  return best;
}

export const isInsideIsland = (x: number, z: number) => Math.hypot(x, z) < WORLD.islandRadius;
