export type FrameCallback = (now: number, dt: number) => void;

export type FrameLoopOptions = {
  /** 탭을 오래 비웠다 돌아와도 한 프레임에 너무 많이 움직이지 않게 dt를 자른다(ms). */
  maxDt?: number;
  /** 테스트용 주입. 기본은 브라우저 것. */
  requestFrame?: (cb: (now: number) => void) => number;
  cancelFrame?: (id: number) => void;
  now?: () => number;
};

/** requestAnimationFrame 루프를 시작하고, 멈추는 함수를 돌려준다. */
export function startFrameLoop(
  frame: FrameCallback,
  {
    maxDt = 50,
    requestFrame = (cb) => requestAnimationFrame(cb),
    cancelFrame = (id) => cancelAnimationFrame(id),
    now = () => performance.now(),
  }: FrameLoopOptions = {},
): () => void {
  let last = now();
  let id = 0;
  let running = true;

  const tick = (ts: number) => {
    if (!running) return;
    const dt = Math.min(ts - last, maxDt);
    last = ts;
    frame(ts, dt);
    if (running) id = requestFrame(tick);
  };
  id = requestFrame(tick);

  return () => {
    running = false;
    cancelFrame(id);
  };
}
