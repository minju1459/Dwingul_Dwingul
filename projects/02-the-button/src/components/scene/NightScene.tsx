"use client";

import { useEffect, useRef, useState } from "react";
import { BigButton } from "@/components/button/BigButton";
import { LiveStats } from "@/components/stats/LiveStats";
import { useFakeRealtime } from "@/hooks/useFakeRealtime";

const RIPPLE_MS = 900;

export function NightScene() {
  const [globalRipples, setGlobalRipples] = useState<number[]>([]);
  const rippleTimers = useRef(new Set<ReturnType<typeof setTimeout>>());

  // 다른 사람이 누를 때마다 화면 전체에 물결을 한 번 띄웠다가 지운다.
  const { state, remotePressCount, pressLocal } = useFakeRealtime({
    onRemotePress: () => {
      const id = Date.now();
      setGlobalRipples((arr) => [...arr, id]);
      const timer = setTimeout(() => {
        rippleTimers.current.delete(timer);
        setGlobalRipples((arr) => arr.filter((n) => n !== id));
      }, RIPPLE_MS);
      rippleTimers.current.add(timer);
    },
  });

  useEffect(() => {
    const timers = rippleTimers.current;
    return () => {
      for (const t of timers) clearTimeout(t);
    };
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 36,
        padding: 32,
      }}
    >
      <h1
        style={{
          position: "relative",
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: 26,
          color: "var(--text-soft)",
          letterSpacing: 4,
          textAlign: "center",
          margin: 0,
          zIndex: 1,
        }}
      >
        안자는 사람
      </h1>

      <div style={{ position: "relative", zIndex: 1 }}>
        <LiveStats state={state} />
      </div>

      <div style={{ position: "relative", zIndex: 1 }}>
        <BigButton onPress={pressLocal} remotePressCount={remotePressCount} />
      </div>

      {globalRipples.map((id) => (
        <span
          key={id}
          aria-hidden
          style={{
            position: "fixed",
            inset: 0,
            pointerEvents: "none",
            background: "radial-gradient(circle at center, rgba(255,90,90,0.05) 0%, transparent 60%)",
            animation: "global-ripple 0.9s ease-out forwards",
            zIndex: 0,
          }}
        />
      ))}

      <style>{`
        @keyframes global-ripple {
          0%   { opacity: 0;    transform: scale(0.6); }
          40%  { opacity: 1;    transform: scale(1.0); }
          100% { opacity: 0;    transform: scale(1.4); }
        }
      `}</style>
    </div>
  );
}
