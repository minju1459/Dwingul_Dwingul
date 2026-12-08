import { ArrowRight } from "lucide-react";
import { unlock } from "../audio/sound";
import { useGame } from "../store";

const TAGS = [
  { t: "불멍", bg: "var(--color-butter)", r: "-4deg" },
  { t: "코코아", bg: "var(--color-berry)", r: "3deg" },
  { t: "눈사람", bg: "var(--color-mint)", r: "-2deg" },
  { t: "눈싸움", bg: "var(--color-sky)", r: "4deg" },
];

export function Title() {
  const set = useGame((s) => s.set);
  const start = () => {
    unlock();
    set({ screen: "select" });
  };
  return (
    <main className="fixed inset-0 overflow-hidden bg-night">
      <picture>
        <source media="(orientation: portrait)" srcSet="/images/title_9x16.webp" />
        <img src="/images/title_16x9.webp" alt="" className="absolute inset-0 h-full w-full object-cover" />
      </picture>
      {/* 글자가 읽히도록 아래쪽(가로 화면은 왼쪽)만 단색으로 살짝 눌러 준다 */}
      <div className="absolute inset-x-0 bottom-0 h-[55%] bg-night/60 [mask-image:linear-gradient(transparent,#000_45%)] landscape:inset-y-0 landscape:right-auto landscape:h-full landscape:w-[50%] landscape:[mask-image:linear-gradient(90deg,#000_55%,transparent)]" />

      <div className="relative flex h-full flex-col justify-end gap-4 px-6 pb-[max(28px,env(safe-area-inset-bottom))] landscape:max-w-[520px] landscape:justify-center landscape:pb-0 landscape:pl-[6vw]">
        <img
          src="/images/logo.png"
          alt="눈덩이 마을"
          className="fade-up w-[min(78vw,380px)] drop-shadow-[0_5px_0_rgba(29,27,51,.6)]"
        />
        <h1 className="fade-up font-display text-[30px] leading-[1.25] text-snow [animation-delay:.08s] [text-shadow:0_3px_0_var(--color-ink)] sm:text-[36px]">
          눈 오는 섬에서
          <br />
          같이 멍때려요
        </h1>
        <div className="fade-up flex flex-wrap gap-2 [animation-delay:.14s]">
          {TAGS.map((x) => (
            <span key={x.t} className="tag" style={{ background: x.bg, transform: `rotate(${x.r})` }}>
              {x.t}
            </span>
          ))}
        </div>
        <div className="fade-up mt-2 [animation-delay:.2s]">
          <button type="button" className="btn btn-butter h-[60px] w-full max-w-[340px] text-[21px]" onClick={start}>
            놀러 가기
            <ArrowRight size={22} strokeWidth={3} />
          </button>
        </div>
        <p className="text-[13px] font-semibold text-snow/75">가입 없어요 · 소리 켜면 더 포근해요</p>
      </div>
    </main>
  );
}
