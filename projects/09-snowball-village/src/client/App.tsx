import { lazy, Suspense, useEffect } from "react";
import { bindKeyboard } from "./lib/input";
import { connect, disconnect } from "./lib/net";
import { useGame } from "./store";
import { Hud } from "./ui/Hud";
import { Select } from "./ui/Select";
import { Title } from "./ui/Title";

// 3D 부분은 무거우니 마을에 들어갈 때 불러온다
const Game = lazy(() => import("./scene/Game").then((m) => ({ default: m.Game })));

export function App() {
  const screen = useGame((s) => s.screen);
  const village = useGame((s) => s.village);

  useEffect(() => bindKeyboard(), []);

  // 초대 링크(?v=f-xxxxx)로 들어오면 그 마을을 미리 골라 둔다
  useEffect(() => {
    const v = new URLSearchParams(location.search).get("v");
    if (v && /^(square-\d{1,2}|f-[a-z0-9]{4,8})$/.test(v)) useGame.getState().set({ village: v });
  }, []);

  useEffect(() => {
    if (screen !== "village") return;
    connect(village);
    return () => disconnect();
  }, [screen, village]);

  if (screen === "title") return <Title />;
  if (screen === "select") return <Select />;
  return (
    <div className="fixed inset-0 overflow-hidden bg-night">
      <Suspense fallback={<Loading />}>
        <Game />
      </Suspense>
      <Hud />
    </div>
  );
}

function Loading() {
  return (
    <div className="dots-bg absolute inset-0 grid place-items-center">
      <p className="font-display text-2xl text-snow [text-shadow:0_2px_0_var(--color-ink)]">마을 가는 중…</p>
    </div>
  );
}
