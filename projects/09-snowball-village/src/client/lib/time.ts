import { WORLD } from "../../shared/constants";

/** 한국 시간의 오늘 0시부터 지난 초 */
export function kstSecondsOfDay(now = Date.now()) {
  const d = new Date(now + 9 * 3600_000);
  return d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds();
}

/**
 * 트리 점등식 상태.
 * - countdown: 시작 5분 전부터 남은 초
 * - live: 점등 후 40초 동안 true
 */
export function lightingState(now = Date.now()) {
  const s = kstSecondsOfDay(now);
  const at = WORLD.lightingHourKST * 3600;
  const diff = at - s;
  return {
    countdown: diff > 0 && diff <= 300 ? diff : null,
    live: s >= at && s < at + 40,
  };
}
