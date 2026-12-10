"use client";

import { useEffect, useState } from "react";
import { formatClock } from "./formatClock";

export function useClock(intervalMs = 30_000) {
  const [text, setText] = useState<string>(() => formatClock(new Date()));

  useEffect(() => {
    const tick = () => setText(formatClock(new Date()));
    tick();
    const id = setInterval(tick, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return text;
}
