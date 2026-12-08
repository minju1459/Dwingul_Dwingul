// 이모트를 스티커로 그리는 곳. 화면 버튼과 캐릭터 머리 위 말풍선이 같이 쓴다.
import { Hand, Heart, Moon, PartyPopper, Smile, Snowflake } from "lucide-react";
import type { EmoteId } from "../../shared/constants";

export const EMOTE_UI: Record<EmoteId, { Icon: typeof Hand; bg: string; label: string }> = {
  wave: { Icon: Hand, bg: "var(--color-butter)", label: "안녕" },
  heart: { Icon: Heart, bg: "var(--color-berry)", label: "하트" },
  clap: { Icon: PartyPopper, bg: "var(--color-mint)", label: "짝짝" },
  bow: { Icon: Smile, bg: "var(--color-lilac)", label: "꾸벅" },
  yawn: { Icon: Moon, bg: "var(--color-sky)", label: "졸려" },
  snow: { Icon: Snowflake, bg: "#ffffff", label: "눈뭉치" },
};

export function EmoteSticker({ id, size = 40 }: { id: EmoteId; size?: number }) {
  const { Icon, bg } = EMOTE_UI[id];
  return (
    <span
      className="inline-grid place-items-center rounded-full border-[2.5px] border-ink"
      style={{ width: size, height: size, background: bg }}
    >
      <Icon size={size * 0.5} strokeWidth={2.6} fill={id === "heart" ? "#fff" : "none"} color="var(--color-ink)" />
    </span>
  );
}
