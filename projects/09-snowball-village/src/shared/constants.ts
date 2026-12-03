// 화면과 서버가 같이 쓰는 고정 값. 여기만 고치면 양쪽에 같이 반영된다.

export const CHARACTERS = [
  { id: "bori", name: "보리", animal: "곰", tint: "#d9a35b" },
  { id: "somi", name: "솜이", animal: "토끼", tint: "#a9d2ef" },
  { id: "kongkong", name: "콩콩", animal: "펭귄", tint: "#f2a15b" },
  { id: "gyuli", name: "귤이", animal: "고양이", tint: "#9fb89a" },
] as const;

export type CharacterId = (typeof CHARACTERS)[number]["id"];
export const CHARACTER_IDS: readonly string[] = CHARACTERS.map((c) => c.id);
export const isCharacterId = (v: unknown): v is CharacterId => typeof v === "string" && CHARACTER_IDS.includes(v);

/** 채팅 대신 쓰는 이모트. 키보드 숫자 1~6과 짝지어진다. */
export const EMOTES = [
  { id: "wave", label: "손 흔들기" },
  { id: "heart", label: "하트" },
  { id: "clap", label: "박수" },
  { id: "bow", label: "꾸벅" },
  { id: "yawn", label: "하품" },
  { id: "snow", label: "눈 던지기" },
] as const;
export type EmoteId = (typeof EMOTES)[number]["id"];
export const isEmoteId = (v: unknown): v is EmoteId => typeof v === "string" && EMOTES.some((e) => e.id === v);

/** 정해진 짧은 말풍선만 쓸 수 있다 (자유 채팅 없음). */
export const PHRASES = ["안뇽!", "따뜻하다", "고마워", "같이 앉자", "예쁘다", "잘 자"] as const;

/** 소원 오너먼트 색 (이미지 ornament-0~4와 순서가 같다) */
export const ORNAMENT_COLORS = ["#efe6d2", "#e0473f", "#86c3ea", "#4fae54", "#f2c94c"] as const;

export const WORLD = {
  islandRadius: 38,
  maxPlayersPerVillage: 50,
  publicVillages: 12,
  wishMaxLength: 40,
  wishLimit: 120,
  snowmanLimit: 60,
  /** 트리 점등식 시각 (한국 시간, 시) */
  lightingHourKST: 21,
  /** 위치 전송 주기 (ms) */
  moveSendMs: 100,
  /** 서버가 모두에게 위치를 묶어 보내는 주기 (ms) */
  tickMs: 100,
} as const;

export type SeatArea = "fire" | "bench" | "stand";
export type SeatSpot = { id: string; x: number; z: number; ry: number; area: SeatArea };

const FIRE = { x: -15, z: 9 };
const fireSeats: SeatSpot[] = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * Math.PI * 2 + 0.3;
  const x = FIRE.x + Math.cos(a) * 3.2;
  const z = FIRE.z + Math.sin(a) * 3.2;
  return { id: `fire-${i}`, x, z, ry: Math.atan2(FIRE.x - x, FIRE.z - z), area: "fire" };
});

/** 마을 배치. 생성한 섬 전경 이미지를 보고 잡은 자리들. */
export const LAYOUT = {
  tree: { x: 0, z: 0 },
  santa: { x: 3.2, z: 2.6 },
  rudolph: { x: -8.2, z: -2.4 },
  fire: FIRE,
  cocoa: { x: 12, z: 5, ry: -Math.PI / 2 },
  musicBox: { x: -4.5, z: 4.5 },
  mailbox: { x: 13, z: 10 },
  sleigh: { x: -6.5, z: -4, ry: 0.6 },
  pond: { x: 5, z: 17 },
  hill: { x: 18, z: -20, r: 13, h: 3.2 },
  bench: { x: 20, z: -27.5, ry: Math.PI },
  cabins: [
    { x: -16, z: -12, ry: 0.55 },
    { x: 8, z: -15, ry: -0.15 },
    { x: 19, z: 3, ry: -1.35 },
  ],
  lamps: [
    { x: -5, z: -8 },
    { x: 6, z: -7 },
    { x: 7.5, z: 8 },
    { x: -7.5, z: 8.5 },
    { x: 14, z: -6 },
    { x: -12, z: 2 },
  ],
  seats: [
    ...fireSeats,
    { id: "bench-0", x: 19.3, z: -27.5, ry: Math.PI, area: "bench" },
    { id: "bench-1", x: 20.7, z: -27.5, ry: Math.PI, area: "bench" },
    { id: "stand-0", x: 9.4, z: 3.8, ry: Math.PI / 2, area: "stand" },
    { id: "stand-1", x: 9.4, z: 6.2, ry: Math.PI / 2, area: "stand" },
  ] as SeatSpot[],
  spawn: { x: 0, z: 10 },
} as const;
