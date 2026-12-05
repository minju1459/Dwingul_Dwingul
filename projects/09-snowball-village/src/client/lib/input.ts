// 키보드 입력. 이동 키는 계속 눌린 상태를 보고, 행동 키는 누를 때 한 번만.
import { EMOTES } from "../../shared/constants";
import { useGame } from "../store";
import { doEmote, doPrompt, throwSnow } from "./actions";

const down = new Set<string>();

export const keys = {
  axis() {
    const x =
      (down.has("KeyD") || down.has("ArrowRight") ? 1 : 0) - (down.has("KeyA") || down.has("ArrowLeft") ? 1 : 0);
    const y = (down.has("KeyW") || down.has("ArrowUp") ? 1 : 0) - (down.has("KeyS") || down.has("ArrowDown") ? 1 : 0);
    return { x, y, run: down.has("ShiftLeft") || down.has("ShiftRight") };
  },
};

const typing = (e: KeyboardEvent) => {
  const t = e.target as HTMLElement | null;
  return !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
};

export function bindKeyboard() {
  const onDown = (e: KeyboardEvent) => {
    if (typing(e)) return;
    const g = useGame.getState();
    if (g.screen !== "village") return;
    if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
    if (e.repeat) {
      down.add(e.code);
      return;
    }
    down.add(e.code);
    if (e.code === "KeyE" || e.code === "Space" || e.code === "Enter") doPrompt();
    else if (e.code === "KeyF") throwSnow();
    else if (e.code === "Escape") g.set({ wishOpen: false, emoteOpen: false, helpOpen: false });
    else if (e.code === "KeyQ") g.set({ emoteOpen: !g.emoteOpen });
    else if (/^Digit[1-6]$/.test(e.code)) doEmote(EMOTES[Number(e.code.slice(5)) - 1].id);
  };
  const onUp = (e: KeyboardEvent) => down.delete(e.code);
  const clear = () => down.clear();
  window.addEventListener("keydown", onDown);
  window.addEventListener("keyup", onUp);
  window.addEventListener("blur", clear);
  return () => {
    window.removeEventListener("keydown", onDown);
    window.removeEventListener("keyup", onUp);
    window.removeEventListener("blur", clear);
  };
}
