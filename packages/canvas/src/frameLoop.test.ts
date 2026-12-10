import { describe, expect, it } from "vitest";
import { startFrameLoop } from "./frameLoop";

function fakeFrames() {
  let queued: ((now: number) => void) | null = null;
  let cancelled = 0;
  return {
    requestFrame: (cb: (now: number) => void) => {
      queued = cb;
      return 1;
    },
    cancelFrame: () => {
      cancelled += 1;
      queued = null;
    },
    fire(now: number) {
      const cb = queued;
      queued = null;
      cb?.(now);
    },
    get pending() {
      return queued !== null;
    },
    get cancelled() {
      return cancelled;
    },
  };
}

describe("startFrameLoop", () => {
  it("프레임마다 지난 시간(dt)을 넘기고 다음 프레임을 예약한다", () => {
    const frames = fakeFrames();
    const calls: [number, number][] = [];
    startFrameLoop((now, dt) => calls.push([now, dt]), { ...frames, now: () => 1000 });

    frames.fire(1016);
    frames.fire(1033);

    expect(calls).toEqual([
      [1016, 16],
      [1033, 17],
    ]);
    expect(frames.pending).toBe(true);
  });

  it("dt는 maxDt를 넘지 않는다", () => {
    const frames = fakeFrames();
    const dts: number[] = [];
    startFrameLoop((_, dt) => dts.push(dt), { ...frames, now: () => 0, maxDt: 50 });
    frames.fire(5000);
    expect(dts).toEqual([50]);
  });

  it("멈추면 예약을 취소하고 더 그리지 않는다", () => {
    const frames = fakeFrames();
    let count = 0;
    const stop = startFrameLoop(
      () => {
        count += 1;
      },
      { ...frames, now: () => 0 },
    );
    stop();
    frames.fire(16);
    expect(count).toBe(0);
    expect(frames.cancelled).toBe(1);
  });
});
