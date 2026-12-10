/** 다른 사람 클릭 시뮬레이션 간격 (랜덤 ms). */
export const REMOTE_MIN_MS = 1_800;
export const REMOTE_MAX_MS = 7_000;

/** 접속자 수는 이 아래로 내려가지 않는다. */
export const MIN_AWAKE = 50;

export function nextRemoteDelay(random: () => number = Math.random) {
  return REMOTE_MIN_MS + random() * (REMOTE_MAX_MS - REMOTE_MIN_MS);
}

/** 접속자 수를 -3 ~ +3 만큼 출렁인다. */
export function driftAwake(prev: number, random: () => number = Math.random) {
  const delta = Math.floor(random() * 7) - 3;
  return Math.max(MIN_AWAKE, prev + delta);
}
