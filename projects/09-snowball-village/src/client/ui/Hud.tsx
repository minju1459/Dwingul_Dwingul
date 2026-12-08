// 마을 화면 위의 버튼과 안내. 불멍 중에는 거의 다 숨긴다.
import {
  Armchair,
  ArrowUp,
  CircleHelp,
  Coffee,
  Gift,
  Hand,
  LogOut,
  Music,
  Smile,
  Snowflake,
  Sparkles,
  UserPlus,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { EMOTES, LAYOUT, ORNAMENT_COLORS, PHRASES, WORLD } from "../../shared/constants";
import { setMuted, sfx, unlock } from "../audio/sound";
import { doEmote, doPrompt, standUp, throwSnow } from "../lib/actions";
import { say, send } from "../lib/net";
import { lightingState } from "../lib/time";
import { type Prompt, useGame, villageLabel } from "../store";
import { EMOTE_UI, EmoteSticker } from "./emotes";
import { Joystick } from "./Joystick";

const isTouch = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;

const PROMPT_ICON: Record<Prompt["kind"], typeof Hand> = {
  sit: Armchair,
  stand: ArrowUp,
  cocoa: Coffee,
  sip: Coffee,
  wish: Sparkles,
  music: Music,
  roll: Snowflake,
  place: Hand,
};

export function Hud() {
  const g = useGame();
  const seat = g.mySeat ? LAYOUT.seats.find((s) => s.id === g.mySeat) : null;
  const fireMode = seat?.area === "fire";
  const online = Object.keys(g.roster).length;
  const PromptIcon = g.prompt ? PROMPT_ICON[g.prompt.kind] : null;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-40 select-none"
      style={{
        padding:
          "max(12px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(14px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left))",
      }}
    >
      {/* 위 */}
      <div
        className={`flex items-start justify-between gap-2 transition-opacity duration-700 ${fireMode ? "opacity-0" : ""}`}
      >
        <div className="flex flex-col items-start gap-2">
          <span className="tag pointer-events-auto">
            <span className="h-2.5 w-2.5 rounded-full border-[1.5px] border-ink bg-mint" />
            {villageLabel(g.village)}
            <span className="opacity-50">·</span>
            {online}명
          </span>
          {g.stats && (
            <span className="tag gap-2.5 bg-snow/90! font-semibold">
              <Stat Icon={Coffee} n={g.stats.cocoa} label="오늘 마신 코코아" />
              <Stat Icon={Sparkles} n={g.stats.wishes} label="걸린 소원" />
              <Stat Icon={Snowflake} n={g.stats.snowmen} label="눈사람" />
            </span>
          )}
        </div>
        <div className="pointer-events-auto flex items-center gap-2">
          <button type="button" className="btn btn-sm btn-berry h-11! px-3.5!" onClick={() => invite(g.village)}>
            <UserPlus size={18} strokeWidth={2.8} />
            초대
          </button>
          <button
            type="button"
            className="ibtn"
            aria-label={g.muted ? "소리 켜기" : "소리 끄기"}
            onClick={() => {
              unlock();
              setMuted(!g.muted);
              g.set({ muted: !g.muted });
            }}
          >
            {g.muted ? <VolumeX size={19} strokeWidth={2.6} /> : <Volume2 size={19} strokeWidth={2.6} />}
          </button>
          <button type="button" className="ibtn" aria-label="놀이 방법" onClick={() => g.set({ helpOpen: true })}>
            <CircleHelp size={19} strokeWidth={2.6} />
          </button>
          <button
            type="button"
            className="ibtn"
            aria-label="나가기"
            onClick={() => g.set({ screen: "select", mySeat: null })}
          >
            <LogOut size={18} strokeWidth={2.6} />
          </button>
        </div>
      </div>

      <LightingBanner />

      {/* 알림 */}
      <div className="absolute inset-x-0 top-[104px] flex flex-col items-center gap-2 px-4">
        {g.toasts.map((t) => (
          <div key={t.id} className="toast fade-up max-w-full truncate">
            {t.text}
          </div>
        ))}
      </div>

      {fireMode && <FireMode />}
      {seat && !fireMode && (
        <div className="pointer-events-auto absolute bottom-[max(18px,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2">
          <button type="button" className="btn" onClick={standUp}>
            <ArrowUp size={18} strokeWidth={3} />
            일어나기
          </button>
        </div>
      )}

      {/* 아래: 조작 */}
      {!seat && (
        <>
          <div className="absolute bottom-[max(18px,env(safe-area-inset-bottom))] left-[max(16px,env(safe-area-inset-left))]">
            {isTouch ? <Joystick /> : <KeyHints />}
          </div>
          <div className="pointer-events-auto absolute right-[max(16px,env(safe-area-inset-right))] bottom-[max(18px,env(safe-area-inset-bottom))] flex flex-col items-end gap-3">
            {g.emoteOpen && <EmotePanel />}
            {g.prompt && PromptIcon && (
              <button
                key={g.prompt.kind}
                type="button"
                onClick={doPrompt}
                className="btn btn-butter pop-in h-[60px] gap-2.5 pr-5 pl-2 text-[18px]"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-white">
                  <PromptIcon size={20} strokeWidth={2.8} />
                </span>
                {g.prompt.label}
                {!isTouch && <span className="kbd ml-1">E</span>}
              </button>
            )}
            <div className="flex items-end gap-2.5">
              <button
                type="button"
                className={`ibtn ibtn-lg ${g.emoteOpen ? "bg-butter!" : ""}`}
                aria-label="이모트"
                aria-expanded={g.emoteOpen}
                onClick={() => g.set({ emoteOpen: !g.emoteOpen })}
              >
                {g.emoteOpen ? <X size={24} strokeWidth={3} /> : <Smile size={26} strokeWidth={2.6} />}
              </button>
              <button type="button" className="ibtn ibtn-lg bg-sky!" aria-label="눈 던지기" onClick={throwSnow}>
                <Snowflake size={26} strokeWidth={2.6} />
              </button>
            </div>
          </div>
        </>
      )}

      {g.wishOpen && <WishModal />}
      {g.helpOpen && <HelpModal />}
      <HitSplat />
      <ConnOverlay />
    </div>
  );
}

function Stat({ Icon, n, label }: { Icon: typeof Hand; n: number; label: string }) {
  return (
    <span className="flex items-center gap-1" title={label} role="img" aria-label={`${label} ${n}`}>
      <Icon size={14} strokeWidth={2.8} />
      {n}
    </span>
  );
}

function KeyHints() {
  const row = (keys: string[], text: string) => (
    <span className="flex items-center gap-1.5">
      {keys.map((k) => (
        <span key={k} className="kbd">
          {k}
        </span>
      ))}
      <span className="ml-0.5">{text}</span>
    </span>
  );
  return (
    <div className="stk flex flex-col gap-1.5 bg-snow/92! px-3.5 py-3 text-[12px] font-bold shadow-[0_3px_0_var(--color-ink)]!">
      {row(["W", "A", "S", "D"], "이동 (Shift 달리기)")}
      {row(["E"], "행동")}
      {row(["F"], "눈 던지기")}
      {row(["1-6"], "이모트 · 드래그로 둘러보기")}
    </div>
  );
}

async function invite(village: string) {
  const url = `${location.origin}/?v=${village}`;
  const g = useGame.getState();
  try {
    if (navigator.share && isTouch) {
      await navigator.share({ title: "눈덩이 마을", text: "같이 눈사람 만들자 ⛄", url });
      return;
    }
    await navigator.clipboard.writeText(url);
    g.toast("링크 복사 완료! 친구한테 보내 주세요");
  } catch {
    g.toast(url);
  }
}

function EmotePanel() {
  return (
    <div className="stk pop-in w-[min(92vw,340px)] origin-bottom-right p-3">
      <div className="grid grid-cols-6 gap-1">
        {EMOTES.map((e, i) => (
          <button
            key={e.id}
            type="button"
            className="flex flex-col items-center gap-1 rounded-xl py-1 transition-transform active:scale-90"
            aria-label={`${EMOTE_UI[e.id].label} (${i + 1})`}
            onClick={() => doEmote(e.id)}
          >
            <EmoteSticker id={e.id} size={42} />
            <span className="text-[11px] font-bold">{EMOTE_UI[e.id].label}</span>
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5 border-t-2 border-dashed border-ink/25 pt-3">
        {PHRASES.map((p, i) => (
          <button
            key={p}
            type="button"
            className="rounded-full border-2 border-ink bg-white px-3 py-1.5 text-[13px] font-bold transition-transform active:scale-95"
            onClick={() => {
              say(i);
              sfx.pop();
            }}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}

/** 불멍: 화면을 비우고, 마시멜로 굽기만 남긴다 */
function FireMode() {
  const [heat, setHeat] = useState(0);
  const holding = useRef(false);
  const raf = useRef(0);
  const g = useGame();
  const start = () => {
    holding.current = true;
    const t0 = performance.now();
    const tick = () => {
      if (!holding.current) return;
      setHeat(Math.min(1, (performance.now() - t0) / 4200));
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const stop = () => {
    if (!holding.current) return;
    holding.current = false;
    cancelAnimationFrame(raf.current);
    if (heat < 0.05) return;
    if (heat < 0.38) g.toast("아직 말랑 하얘요. 조금만 더!");
    else if (heat < 0.76) {
      g.toast("겉바속촉 완벽 마시멜로 🔥");
      sfx.toast();
      doEmote("heart");
    } else g.toast("앗… 숯이 됐어요");
    setHeat(0);
  };
  const color = heat < 0.38 ? "#fffaf0" : heat < 0.76 ? "#e7a54e" : "#3a2a22";
  return (
    <div className="pointer-events-auto absolute inset-x-0 bottom-[max(22px,env(safe-area-inset-bottom))] flex flex-col items-center gap-3 px-4">
      <p className="font-display text-[15px] text-snow [text-shadow:0_2px_0_var(--color-ink)]">타닥타닥… 불멍 중</p>
      <div className="flex items-center gap-2.5">
        <button type="button" className="ibtn ibtn-lg" aria-label="일어나기" onClick={standUp}>
          <ArrowUp size={24} strokeWidth={3} />
        </button>
        <button
          type="button"
          className="btn btn-butter relative h-[58px] overflow-hidden pl-3"
          onPointerDown={start}
          onPointerUp={stop}
          onPointerLeave={stop}
        >
          <span className="h-7 w-7 rounded-lg border-2 border-ink" style={{ background: color }} />꾹 눌러서 굽기
          <span
            className="absolute inset-x-0 bottom-0 h-1.5 bg-berry"
            style={{ transform: `scaleX(${heat})`, transformOrigin: "left" }}
          />
        </button>
        <button type="button" className="ibtn ibtn-lg bg-berry!" aria-label="하트" onClick={() => doEmote("heart")}>
          <EmoteSticker id="heart" size={30} />
        </button>
      </div>
    </div>
  );
}

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div
      className="pointer-events-auto absolute inset-0 grid place-items-end bg-ink/45 sm:place-items-center"
      onClick={onClose}
    >
      <div
        className="stk fade-up flex max-h-[86vh] w-full flex-col rounded-b-none p-5 pb-[max(20px,env(safe-area-inset-bottom))] sm:w-[min(94vw,480px)] sm:rounded-b-[22px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[22px]">{title}</h2>
          <button type="button" className="ibtn h-9! w-9!" aria-label="닫기" onClick={onClose}>
            <X size={18} strokeWidth={3} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function WishModal() {
  const g = useGame();
  const [text, setText] = useState("");
  const [color, setColor] = useState(1);
  const list = [...g.wishes].reverse();
  const close = () => g.set({ wishOpen: false });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    send({ t: "wish", text: t, color });
    setText("");
    g.toast("트리에 소원 걸었어요 ✨");
    close();
  };
  return (
    <Sheet title="소원 걸기" onClose={close}>
      <form onSubmit={submit} className="mt-3">
        <div className="flex gap-2">
          {ORNAMENT_COLORS.map((c, i) => (
            <button
              key={c}
              type="button"
              aria-label={`구슬 색 ${i + 1}`}
              aria-pressed={color === i}
              onClick={() => setColor(i)}
              className="h-9 w-9 rounded-full border-[2.5px] border-ink transition-transform"
              style={{
                background: c,
                transform: color === i ? "scale(1.15) translateY(-2px)" : undefined,
                boxShadow: color === i ? "0 3px 0 var(--color-ink)" : undefined,
              }}
            />
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            value={text}
            autoFocus
            maxLength={WORLD.wishMaxLength}
            onChange={(e) => setText(e.target.value)}
            placeholder="올해 꼭 이뤄졌으면 하는 거 하나"
            className="field flex-1"
          />
          <button type="submit" className="btn btn-butter h-[52px]!" disabled={!text.trim()}>
            걸기
          </button>
        </div>
        <p className="mt-1 pr-1 text-right text-[12px] font-semibold opacity-50">
          {text.length}/{WORLD.wishMaxLength}
        </p>
      </form>
      <p className="mt-1 text-[13px] font-bold opacity-60">이 마을에 걸린 소원 {g.wishes.length}</p>
      <ul className="mt-2 flex-1 space-y-2 overflow-y-auto pr-1">
        {list.length === 0 && (
          <li className="rounded-2xl border-2 border-dashed border-ink/30 px-4 py-5 text-center text-[14px] font-semibold opacity-60">
            아직 텅 비었어요. 첫 소원 주인공 해 주세요
          </li>
        )}
        {list.map((w) => (
          <li key={w.id} className="flex items-start gap-3 rounded-2xl border-2 border-ink bg-white px-3 py-2.5">
            <span
              className="mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 border-ink"
              style={{ background: ORNAMENT_COLORS[w.color] }}
            />
            <div className="min-w-0">
              <p className="break-words text-[15px] font-semibold">{w.text}</p>
              <p className="text-[12px] font-medium opacity-50">{w.name}</p>
            </div>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

const HELP = [
  {
    Icon: Snowflake,
    bg: "var(--color-sky)",
    t: "눈 위를 걸으면 눈덩이가 굴러가며 커져요. 큰 거 위에 작은 거 올리면 눈사람!",
  },
  { Icon: Armchair, bg: "var(--color-butter)", t: "모닥불 통나무에 앉으면 불멍 모드. 마시멜로도 구워 봐요" },
  { Icon: Coffee, bg: "var(--color-berry)", t: "노점에서 코코아 받아서 다섯 모금 홀짝" },
  { Icon: Sparkles, bg: "var(--color-mint)", t: "트리에 소원 걸면 구슬로 달려요. 다음에 와도 그대로" },
  { Icon: Gift, bg: "var(--color-lilac)", t: `매일 밤 ${WORLD.lightingHourKST}시, 다 같이 트리 점등식` },
  { Icon: Smile, bg: "#fff", t: "채팅은 없어요. 이모트랑 한마디로 충분해요" },
];

function HelpModal() {
  const set = useGame((s) => s.set);
  const close = () => set({ helpOpen: false });
  return (
    <Sheet title="이렇게 놀아요" onClose={close}>
      <ul className="mt-4 space-y-2.5">
        {HELP.map(({ Icon, bg, t }) => (
          <li key={t} className="flex items-center gap-3">
            <span
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-[2.5px] border-ink"
              style={{ background: bg }}
            >
              <Icon size={18} strokeWidth={2.8} />
            </span>
            <span className="text-[14px] font-semibold leading-snug">{t}</span>
          </li>
        ))}
      </ul>
      <button type="button" className="btn btn-butter mt-5 w-full" onClick={close}>
        오케이
      </button>
    </Sheet>
  );
}

function LightingBanner() {
  const [state, setState] = useState(lightingState());
  const rang = useRef(false);
  useEffect(() => {
    const id = setInterval(() => {
      const s = lightingState();
      setState(s);
      if (s.live && !rang.current) {
        rang.current = true;
        sfx.bell();
      }
      if (!s.live) rang.current = false;
    }, 1000);
    return () => clearInterval(id);
  }, []);
  if (!state.countdown && !state.live) return null;
  return (
    <div className="mt-3 flex justify-center">
      <div className="toast pop-in wiggle bg-butter! font-display text-[16px] font-normal">
        {state.live
          ? "트리 점등! 다들 광장으로 🎄"
          : `점등식까지 ${Math.floor((state.countdown ?? 0) / 60)}:${String((state.countdown ?? 0) % 60).padStart(2, "0")}`}
      </div>
    </div>
  );
}

function HitSplat() {
  const hit = useGame((s) => s.hitBy);
  const [show, setShow] = useState<{ name: string; at: number } | null>(null);
  useEffect(() => {
    if (!hit) return;
    setShow(hit);
    const t = setTimeout(() => setShow(null), 1200);
    return () => clearTimeout(t);
  }, [hit]);
  if (!show) return null;
  return (
    <div key={show.at} className="absolute inset-0 grid place-items-center">
      <div className="splat absolute inset-0" />
      <div className="bubble pop-in relative rotate-[-4deg] text-[20px]">철퍽! {show.name} 짓이에요</div>
    </div>
  );
}

function ConnOverlay() {
  const conn = useGame((s) => s.conn);
  const set = useGame((s) => s.set);
  if (conn === "open") return null;
  const text =
    conn === "full" ? "여기 꽉 찼어요 🥲" : conn === "closed" ? "잠깐 끊겼어요. 다시 잇는 중…" : "마을 가는 중…";
  return (
    <div className="pointer-events-auto dots-bg absolute inset-0 grid place-items-center">
      <div className="stk pop-in px-7 py-6 text-center">
        {conn !== "full" && <img src="/characters/bori.png" alt="" className="bob mx-auto mb-2 h-20 object-contain" />}
        <p className="font-display text-[20px]">{text}</p>
        {conn === "full" && (
          <button type="button" className="btn btn-butter mt-4" onClick={() => set({ screen: "select" })}>
            다른 데 갈래요
          </button>
        )}
      </div>
    </div>
  );
}
