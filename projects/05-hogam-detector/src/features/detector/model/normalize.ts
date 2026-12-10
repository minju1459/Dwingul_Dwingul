import type { DetectResult, Verdict } from "./types";

const VERDICTS: Verdict[] = ["호감_아님", "애매", "어쩌면_호감"];

function clamp(n: unknown, min: number, max: number, fallback: number) {
  const v = typeof n === "number" ? n : Number(n);
  if (!Number.isFinite(v)) return fallback;
  return Math.max(min, Math.min(max, Math.round(v)));
}

export function normalize(raw: unknown): DetectResult | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;

  const verdict = VERDICTS.includes(r.verdict as Verdict) ? (r.verdict as Verdict) : "호감_아님";

  const headline =
    typeof r.headline === "string" && r.headline.trim().length ? r.headline.trim().slice(0, 40) : "호감 아님.";

  const linesRaw = Array.isArray(r.lines) ? r.lines : [];
  const lines = linesRaw
    .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
    .map((x) => x.trim().slice(0, 80))
    .slice(0, 5);
  if (lines.length === 0) {
    lines.push("데이터 부족. 그냥 직접 물어봐.");
  }

  return {
    verdict,
    headline,
    lines,
    hopeMeter: clamp(r.hopeMeter, 0, 100, 70),
    realityMeter: clamp(r.realityMeter, 0, 100, 18),
    coldness:
      typeof r.coldness === "string" && r.coldness.trim().length ? r.coldness.trim().slice(0, 60) : "AI 냉정도: 미온수",
  };
}

export function extractJson(text: string): unknown {
  // 코드펜스 들어있으면 벗기고, 그래도 안 되면 첫 { ~ 마지막 }까지 파싱.
  const fenced = text.match(/```(?:json)?\s*([\s\S]+?)\s*```/i);
  const candidate = fenced ? fenced[1] : text;
  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(candidate.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}
