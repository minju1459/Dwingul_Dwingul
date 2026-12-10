import { describe, expect, test } from "vitest";
import { extractJson, normalize } from "./normalize";

describe("extractJson", () => {
  test("그냥 JSON", () => {
    expect(extractJson('{"verdict":"애매"}')).toEqual({ verdict: "애매" });
  });

  test("코드펜스를 벗긴다", () => {
    expect(extractJson('```json\n{"verdict":"애매"}\n```')).toEqual({ verdict: "애매" });
  });

  test("앞뒤 말이 붙어 있으면 첫 { 부터 마지막 } 까지", () => {
    expect(extractJson('결과임. {"headline":"호감 아님."} 끝.')).toEqual({ headline: "호감 아님." });
  });

  test("JSON이 없으면 null", () => {
    expect(extractJson("몰라")).toBeNull();
  });
});

describe("normalize", () => {
  test("객체가 아니면 null (라우트가 mock으로 돌린다)", () => {
    expect(normalize(null)).toBeNull();
    expect(normalize("호감")).toBeNull();
  });

  test("빈 객체는 기본값으로 채운다", () => {
    expect(normalize({})).toEqual({
      verdict: "호감_아님",
      headline: "호감 아님.",
      lines: ["데이터 부족. 그냥 직접 물어봐."],
      hopeMeter: 70,
      realityMeter: 18,
      coldness: "AI 냉정도: 미온수",
    });
  });

  test("모르는 verdict는 호감_아님", () => {
    expect(normalize({ verdict: "완전_호감" })?.verdict).toBe("호감_아님");
    expect(normalize({ verdict: "어쩌면_호감" })?.verdict).toBe("어쩌면_호감");
  });

  test("게이지는 0~100 정수로 자르고, 숫자 문자열도 받는다", () => {
    const r = normalize({ hopeMeter: 140.4, realityMeter: "-3" });
    expect(r?.hopeMeter).toBe(100);
    expect(r?.realityMeter).toBe(0);
    expect(normalize({ hopeMeter: "많음" })?.hopeMeter).toBe(70);
  });

  test("줄은 문자열만, 최대 5줄, 줄마다 80자", () => {
    const long = "가".repeat(100);
    const r = normalize({ lines: ["  하나.  ", 3, "", long, "셋.", "넷.", "다섯.", "여섯."] });
    expect(r?.lines).toEqual(["하나.", "가".repeat(80), "셋.", "넷.", "다섯."]);
  });

  test("headline은 40자, coldness는 60자까지", () => {
    const r = normalize({ headline: "나".repeat(50), coldness: "다".repeat(70) });
    expect(r?.headline).toHaveLength(40);
    expect(r?.coldness).toHaveLength(60);
  });
});
