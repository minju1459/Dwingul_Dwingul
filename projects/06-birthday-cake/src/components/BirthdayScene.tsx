"use client";

import { useCallback, useRef, useState } from "react";
import { CANDLE_ANCHORS } from "@/lib/candleConfig";
import { useClapDetection } from "@/lib/useClapDetection";
import CakeStage from "./CakeStage";
import Celebration from "./Celebration";
import ConfettiLayer, { type ConfettiHandle } from "./ConfettiLayer";
import type { FlameCanvasHandle } from "./FlameCanvas";
import Hint from "./Hint";
import ReplayButton from "./ReplayButton";

type Phase = "intro" | "listening" | "celebrating";

export default function BirthdayScene() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [litCount, setLitCount] = useState(CANDLE_ANCHORS.length);
  const [dimmed, setDimmed] = useState(false);

  const flameHandle = useRef<FlameCanvasHandle | null>(null);
  const confettiHandle = useRef<ConfettiHandle | null>(null);

  const handleClap = useCallback(() => {
    if (phase !== "listening") return;
    const ok = flameHandle.current?.extinguishNext();
    if (!ok) return;
    setLitCount(flameHandle.current?.litCount() ?? 0);
  }, [phase]);

  const { micState, start, stop } = useClapDetection({ onClap: handleClap });

  const handleCandleOut = useCallback((x: number, y: number) => {
    confettiHandle.current?.burst(x, y, 22);
  }, []);

  const handleAllOut = useCallback(() => {
    setPhase("celebrating");
    setDimmed(true);
    stop();
    window.setTimeout(() => confettiHandle.current?.cannon(), 280);
    window.setTimeout(() => confettiHandle.current?.cannon(), 900);
  }, [stop]);

  const handleStart = useCallback(() => {
    setPhase("listening");
    void start();
  }, [start]);

  const handleReplay = useCallback(() => {
    flameHandle.current?.reset();
    setLitCount(CANDLE_ANCHORS.length);
    setDimmed(false);
    setPhase("intro");
  }, []);

  const handleSurfaceTap = useCallback(() => {
    if (phase !== "listening") return;
    if (micState === "denied" || micState === "unsupported" || micState === "idle") {
      handleClap();
    }
  }, [phase, micState, handleClap]);

  return (
    <main
      className="relative w-full overflow-hidden select-none"
      style={{ height: "100dvh" }}
      onClick={handleSurfaceTap}
    >
      <div className={`scene-bg ${dimmed ? "dimmed" : ""}`} />
      <div className="relative w-full h-full flex items-center justify-center px-4 sm:px-8 z-10">
        <CakeStage handleRef={flameHandle} onAllOut={handleAllOut} onCandleOut={handleCandleOut} />
      </div>
      <Hint
        phase={phase}
        litCount={litCount}
        totalCandles={CANDLE_ANCHORS.length}
        micState={micState}
        onStartListening={handleStart}
      />
      <Celebration visible={phase === "celebrating"} />
      <ReplayButton visible={phase === "celebrating"} onClick={handleReplay} />
      <ConfettiLayer handleRef={confettiHandle} />
    </main>
  );
}
