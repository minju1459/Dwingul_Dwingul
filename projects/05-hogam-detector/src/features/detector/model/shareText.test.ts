import { expect, test } from "vitest";
import { buildShareText } from "./shareText";
import type { DetectResult } from "./types";

const result: DetectResult = {
  verdict: "호감_아님",
  headline: "호감 아님.",
  lines: ["그냥 위생 관리해준 거임.", "착각 ㄴㄴ."],
  hopeMeter: 14,
  realityMeter: 8,
  coldness: "AI 냉정도: 연애 세포 소멸 상태",
};

test("링크가 있으면 마지막 줄에 붙인다", () => {
  expect(buildShareText("입에 뭐 묻은 거 떼줌", result, "https://example.com")).toBe(
    [
      "🧊 LoveSignal",
      "상황: 입에 뭐 묻은 거 떼줌",
      "",
      "호감 아님.",
      "그냥 위생 관리해준 거임.",
      "착각 ㄴㄴ.",
      "",
      "희망회로 14% / 현실가능성 8%",
      "",
      "👉 https://example.com",
    ].join("\n"),
  );
});

test("링크가 비어 있으면 링크 줄이 없다", () => {
  expect(buildShareText("x", result, "")).not.toContain("👉");
});
