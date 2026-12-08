import { ArrowLeft, ArrowRight, Dices, Lock, Users } from "lucide-react";
import { useState } from "react";
import { CHARACTERS, type CharacterId, WORLD } from "../../shared/constants";
import { unlock } from "../audio/sound";
import { newFriendVillage, randomName, useGame, villageLabel } from "../store";

/** 캐릭터 카드 색과 한 줄 소개 */
const PERSONA: Record<CharacterId, { bg: string; line: string }> = {
  bori: { bg: "var(--color-butter)", line: "포근함 담당" },
  somi: { bg: "var(--color-sky)", line: "수줍음 만렙" },
  kongkong: { bg: "var(--color-berry)", line: "눈싸움 에이스" },
  gyuli: { bg: "var(--color-mint)", line: "코코아 중독" },
};

export function Select() {
  const { profile, setProfile, village, set } = useGame();
  const [code, setCode] = useState("");
  const [tab, setTab] = useState<"square" | "friend">(village.startsWith("f-") ? "friend" : "square");
  const isFriend = village.startsWith("f-");

  const enter = () => {
    unlock();
    if (!profile.name.trim()) setProfile({ name: randomName(profile.ch) });
    const url = new URL(location.href);
    url.searchParams.set("v", village);
    history.replaceState(null, "", url);
    set({ screen: "village" });
  };
  const joinCode = () => {
    const c = code.trim().toLowerCase().replace(/^f-/, "");
    if (/^[a-z0-9]{4,8}$/.test(c)) set({ village: `f-${c}` });
  };

  return (
    <main className="dots-bg min-h-full overflow-y-auto px-4 pt-5 pb-32 sm:px-8">
      <div className="mx-auto flex max-w-[880px] flex-col gap-6">
        <header className="flex items-center gap-3">
          <button type="button" className="ibtn" aria-label="처음으로" onClick={() => set({ screen: "title" })}>
            <ArrowLeft size={20} strokeWidth={3} />
          </button>
          <img src="/images/logo.png" alt="눈덩이 마을" className="h-11" />
        </header>

        {/* 1. 캐릭터 */}
        <section>
          <h2 className="font-display text-[26px] text-snow [text-shadow:0_2px_0_var(--color-ink)]">누구로 놀래요?</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {CHARACTERS.map((c, i) => {
              const on = profile.ch === c.id;
              const p = PERSONA[c.id];
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    const auto = CHARACTERS.some((v) => profile.name.endsWith(` ${v.name}`));
                    setProfile({ ch: c.id, ...(auto ? { name: randomName(c.id) } : {}) });
                  }}
                  className="stk fade-up group relative flex flex-col items-center overflow-hidden px-2 pt-3 pb-3 transition-transform active:translate-y-1"
                  style={{
                    background: on ? p.bg : "var(--color-snow)",
                    transform: on ? "rotate(-1.5deg) translateY(-4px)" : undefined,
                    boxShadow: on ? "0 8px 0 var(--color-ink)" : undefined,
                    animationDelay: `${i * 0.05}s`,
                  }}
                >
                  {on && (
                    <span className="absolute top-2 right-2 rounded-full border-2 border-ink bg-white px-2 py-0.5 font-display text-[11px]">
                      PICK
                    </span>
                  )}
                  <img
                    src={`/characters/${c.id}.png`}
                    alt=""
                    className={`h-36 object-contain sm:h-44 ${on ? "bob" : "transition-transform group-hover:-translate-y-1"}`}
                  />
                  <span className="mt-1 font-display text-[20px]">{c.name}</span>
                  <span className="text-[13px] font-semibold opacity-70">{p.line}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. 닉네임 */}
        <section className="stk p-4">
          <label htmlFor="name" className="font-display text-[17px]">
            닉네임
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="name"
              value={profile.name}
              maxLength={12}
              onChange={(e) => setProfile({ name: e.target.value })}
              className="field flex-1"
            />
            <button
              type="button"
              className="ibtn ibtn-lg bg-butter!"
              aria-label="랜덤 닉네임"
              title="랜덤 닉네임"
              onClick={() => setProfile({ name: randomName(profile.ch) })}
            >
              <Dices size={24} strokeWidth={2.6} />
            </button>
          </div>
        </section>

        {/* 3. 마을 */}
        <section className="stk p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-[17px]">어디로 갈까요?</h2>
            <div className="flex rounded-full border-2 border-ink bg-snow-2 p-0.5">
              {(
                [
                  ["square", "광장", Users],
                  ["friend", "친구끼리", Lock],
                ] as const
              ).map(([k, label, Icon]) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={tab === k}
                  onClick={() => {
                    setTab(k);
                    if (k === "square" && isFriend) set({ village: "square-1" });
                  }}
                  className={`flex h-9 items-center gap-1 rounded-full px-3 text-[13px] font-bold ${tab === k ? "border-2 border-ink bg-white" : "opacity-60"}`}
                >
                  <Icon size={14} strokeWidth={2.8} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {tab === "square" ? (
            <>
              <p className="mt-1 text-[13px] font-medium opacity-60">
                아무나 들어오는 열린 광장이에요 · 한 곳에 {WORLD.maxPlayersPerVillage}명까지
              </p>
              <div className="mt-3 grid grid-cols-6 gap-2">
                {Array.from({ length: WORLD.publicVillages }, (_, i) => `square-${i + 1}`).map((v, i) => (
                  <button
                    key={v}
                    type="button"
                    aria-label={`광장 ${i + 1}`}
                    aria-pressed={village === v}
                    onClick={() => set({ village: v })}
                    className={`grid aspect-square place-items-center rounded-2xl border-2 border-ink font-display text-[18px] transition-transform active:translate-y-0.5 ${
                      village === v ? "bg-butter shadow-[0_3px_0_var(--color-ink)]" : "bg-white"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <p className="mt-1 text-[13px] font-medium opacity-60">링크 받은 친구만 들어올 수 있어요</p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  className="btn btn-berry btn-sm h-[52px]!"
                  onClick={() => set({ village: newFriendVillage() })}
                >
                  새 방 만들기
                </button>
                <div className="flex flex-1 gap-2">
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && joinCode()}
                    placeholder="받은 코드 입력"
                    maxLength={10}
                    className="field flex-1 uppercase placeholder:normal-case"
                  />
                  <button type="button" className="btn btn-sm h-[52px]!" onClick={joinCode}>
                    확인
                  </button>
                </div>
              </div>
              {isFriend && (
                <p className="pop-in mt-3 rounded-2xl border-2 border-dashed border-ink bg-white px-4 py-3 text-[14px] font-semibold">
                  🔒 <b className="font-display font-normal">{village.slice(2).toUpperCase()}</b> 방이에요. 들어가서{" "}
                  <b>초대</b> 버튼 누르면 링크가 복사돼요
                </p>
              )}
            </>
          )}
        </section>
      </div>

      {/* 출발 */}
      <div className="fixed inset-x-0 bottom-0 flex justify-center border-t-[2.5px] border-ink bg-night px-4 pt-4 pb-[max(18px,env(safe-area-inset-bottom))]">
        <button type="button" className="btn btn-butter h-[60px] w-full max-w-[420px] text-[20px]" onClick={enter}>
          {villageLabel(village)} 놀러 가기
          <ArrowRight size={22} strokeWidth={3} />
        </button>
      </div>
    </main>
  );
}
