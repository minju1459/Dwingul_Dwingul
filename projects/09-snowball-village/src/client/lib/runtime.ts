// 매 프레임 바뀌는 값들은 React 상태가 아니라 여기 담아 둔다 (다시 그리기 없이 빠르게).
import type { Anim, Hold } from "../../shared/protocol";

export type Pose = { x: number; z: number; ry: number; anim: Anim; hold: Hold; ball: number };

export type Projectile = {
  id: number;
  owner: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  born: number;
};

export type Burst = { x: number; y: number; z: number; born: number };

export const rt = {
  /** 내 위치 */
  me: { x: 0, z: 10, ry: Math.PI, anim: "idle", hold: null, ball: 0 } as Pose,
  /** 다른 사람들이 마지막으로 알려 준 위치 (그리는 쪽이 부드럽게 따라간다) */
  targets: new Map<string, Pose>(),
  /** 화면에 그려지는 다른 사람 위치 (보간된 값) */
  shown: new Map<string, Pose>(),
  /** 카메라 회전 (마우스·손가락 드래그) */
  cam: { yaw: 0, dist: 8.5, dragging: false },
  /** 이동 입력 (-1~1). 키보드와 조이스틱이 같이 채운다 */
  input: { x: 0, y: 0, run: false, joy: false },
  projectiles: [] as Projectile[],
  bursts: [] as Burst[],
  /** 발자국 새로 찍을 위치 목록 (Snow가 가져간다) */
  stepQueue: [] as { x: number; z: number; ry: number; side: number }[],
  /** 머리 위 말풍선·이모트 (id → 내용, 끝나는 시각) */
  bubbles: new Map<string, { kind: "emote" | "say"; value: string; until: number }>(),
  bubbleVersion: 0,
  /** 볼이 빨개진 사람 (코코아 다 마신 뒤) */
  blush: new Map<string, number>(),
};

let pid = 1;
export const nextProjectileId = () => pid++;
