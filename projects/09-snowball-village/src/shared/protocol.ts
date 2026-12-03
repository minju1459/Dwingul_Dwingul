// 화면 ↔ 서버가 주고받는 메시지 모양. 양쪽이 이 파일 하나를 같이 쓴다.
import type { CharacterId, EmoteId } from "./constants";

export type Anim = "idle" | "walk" | "run" | "sit";
export type Hold = "cocoa" | "ball" | null;

/** 다른 사람에게 보이는 내 상태 */
export type PlayerPub = {
  id: string;
  name: string;
  ch: CharacterId;
  x: number;
  z: number;
  ry: number;
  anim: Anim;
  hold: Hold;
  /** 들고 있는 눈덩이 반지름 */
  ball: number;
  seat: string | null;
};

/** 위치 묶음 전송용 짧은 배열: [id, x, z, ry, anim, hold, ball] */
export type MoveTuple = [string, number, number, number, Anim, Hold, number];

/** 마을에 놓인 눈덩이/눈사람. parts는 아래부터 쌓인 반지름들 */
export type Snowman = {
  id: string;
  x: number;
  z: number;
  parts: number[];
  by: string[];
  at: number;
};

export type Wish = { id: string; text: string; color: number; name: string; at: number };

export type Stats = {
  cocoa: number;
  wishes: number;
  snowmen: number;
  online: number;
  date: string;
};

export type ClientMsg =
  | { t: "hello"; name: string; ch: CharacterId }
  | { t: "move"; x: number; z: number; ry: number; anim: Anim; hold: Hold; ball: number }
  | { t: "emote"; e: EmoteId }
  | { t: "say"; p: number }
  | { t: "sit"; seat: string }
  | { t: "stand" }
  | { t: "drink" }
  | { t: "wish"; text: string; color: number }
  | { t: "place"; x: number; z: number; r: number }
  /** 눈뭉치 던지기: 던진 위치와 방향 */
  | { t: "throw"; x: number; z: number; dx: number; dz: number }
  /** 내가 누구의 눈뭉치에 맞았는지 (맞은 사람이 알린다) */
  | { t: "hit"; by: string };

export type ServerMsg =
  | {
      t: "welcome";
      you: string;
      players: PlayerPub[];
      snowmen: Snowman[];
      wishes: Wish[];
      stats: Stats;
      seats: Record<string, string>;
    }
  | { t: "join"; p: PlayerPub }
  | { t: "leave"; id: string }
  | { t: "moves"; m: MoveTuple[] }
  | { t: "emote"; id: string; e: EmoteId }
  | { t: "say"; id: string; p: number }
  | { t: "seats"; seats: Record<string, string> }
  | { t: "stats"; stats: Stats }
  | { t: "wish"; w: Wish }
  | { t: "snowman"; s: Snowman; removed?: string }
  | { t: "throw"; id: string; x: number; z: number; dx: number; dz: number }
  | { t: "hit"; id: string; by: string }
  | { t: "notice"; text: string }
  | { t: "full" };
