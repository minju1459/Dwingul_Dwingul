import type { DetectResult } from "./types";

// 공유·복사에 쓰는 글. url이 비어 있으면(서버 렌더) 링크 줄을 뺀다.
export function buildShareText(situation: string, result: DetectResult, url: string) {
  const meters = `희망회로 ${result.hopeMeter}% / 현실가능성 ${result.realityMeter}%`;
  const lines = ["🧊 LoveSignal", `상황: ${situation}`, "", result.headline, ...result.lines, "", meters];
  if (url) {
    lines.push("", `👉 ${url}`);
  }
  return lines.join("\n");
}
