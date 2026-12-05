import { create } from "zustand";
import { CHARACTERS, type CharacterId } from "../shared/constants";
import type { PlayerPub, Snowman, Stats, Wish } from "../shared/protocol";

export type Screen = "title" | "select" | "village";
export type ConnState = "idle" | "connecting" | "open" | "closed" | "full";

/** 가까이 갔을 때 할 수 있는 행동 */
export type Prompt =
  | { kind: "sit"; seat: string; label: string }
  | { kind: "cocoa"; label: string }
  | { kind: "wish"; label: string }
  | { kind: "music"; label: string }
  | { kind: "roll"; label: string }
  | { kind: "place"; label: string }
  | { kind: "sip"; label: string }
  | { kind: "stand"; label: string };

export type Toast = { id: number; text: string };

type Profile = { name: string; ch: CharacterId };

const ADJ = ["졸린", "포근한", "말랑한", "반짝이는", "수줍은", "느긋한", "따끈한", "몽글한", "꼬마", "용감한"];

export const randomName = (ch: CharacterId) => {
  const c = CHARACTERS.find((v) => v.id === ch) ?? CHARACTERS[0];
  return `${ADJ[Math.floor(Math.random() * ADJ.length)]} ${c.name}`;
};

function loadProfile(): Profile {
  try {
    const raw = localStorage.getItem("snowball.profile");
    if (raw) {
      const p = JSON.parse(raw) as Profile;
      if (p?.name && CHARACTERS.some((c) => c.id === p.ch)) return p;
    }
  } catch {
    /* 저장소가 막혀 있어도 기본값으로 시작 */
  }
  return { name: randomName("bori"), ch: "bori" };
}

type State = {
  screen: Screen;
  profile: Profile;
  village: string;
  conn: ConnState;
  myId: string | null;
  roster: Record<string, PlayerPub>;
  seats: Record<string, string>;
  snowmen: Snowman[];
  wishes: Wish[];
  stats: Stats | null;
  prompt: Prompt | null;
  mySeat: string | null;
  sips: number;
  wishOpen: boolean;
  emoteOpen: boolean;
  helpOpen: boolean;
  muted: boolean;
  toasts: Toast[];
  hitBy: { name: string; at: number } | null;
  set: (p: Partial<State>) => void;
  setProfile: (p: Partial<Profile>) => void;
  toast: (text: string) => void;
};

let toastId = 1;

export const useGame = create<State>((set, get) => ({
  screen: "title",
  profile: loadProfile(),
  village: "square-1",
  conn: "idle",
  myId: null,
  roster: {},
  seats: {},
  snowmen: [],
  wishes: [],
  stats: null,
  prompt: null,
  mySeat: null,
  sips: 0,
  wishOpen: false,
  emoteOpen: false,
  helpOpen: false,
  muted: false,
  toasts: [],
  hitBy: null,
  set: (p) => set(p),
  setProfile: (p) => {
    const profile = { ...get().profile, ...p };
    try {
      localStorage.setItem("snowball.profile", JSON.stringify(profile));
    } catch {
      /* 무시 */
    }
    set({ profile });
  },
  toast: (text) => {
    const t = { id: toastId++, text };
    set({ toasts: [...get().toasts.slice(-2), t] });
    setTimeout(() => set({ toasts: get().toasts.filter((v) => v.id !== t.id) }), 3200);
  },
}));

/** 마을 이름: 모두의 광장은 square-N, 친구 마을은 f-xxxxx */
export const villageLabel = (v: string) => {
  if (v.startsWith("square-")) return `광장 ${v.slice(7)}`;
  if (v.startsWith("f-")) return `친구방 ${v.slice(2).toUpperCase()}`;
  return v;
};

export const newFriendVillage = () => `f-${Math.random().toString(36).slice(2, 7)}`;
