import { describe, expect, it } from "vitest";
import { cleanName, cleanText, findStackTarget, kstDate } from "./rules";

describe("cleanText", () => {
  it("제어 문자와 보이지 않는 문자를 지운다", () => {
    expect(cleanText("안녕​하세요\n\t", 40)).toBe("안녕하세요");
  });
  it("길이를 자른다", () => {
    expect(cleanText("가".repeat(50), 40)).toHaveLength(40);
  });
  it("문자열이 아니면 빈 문자열", () => {
    expect(cleanText(42, 10)).toBe("");
  });
  it("이름이 비면 기본 이름", () => {
    expect(cleanName("   ")).toBe("눈송이");
  });
});

describe("kstDate", () => {
  it("UTC 15시는 한국 다음 날", () => {
    expect(kstDate(Date.UTC(2026, 11, 9, 15, 30))).toBe("2026-12-10");
  });
});

describe("findStackTarget", () => {
  const base = [{ x: 0, z: 0, parts: [1] }];
  it("가까운 큰 눈덩이 위에 올린다", () => {
    expect(findStackTarget(base, 0.8, 0, 0.6)).toBe(0);
  });
  it("더 크면 못 올린다", () => {
    expect(findStackTarget(base, 0.5, 0, 1.2)).toBe(-1);
  });
  it("멀면 새로 놓는다", () => {
    expect(findStackTarget(base, 5, 0, 0.5)).toBe(-1);
  });
  it("3단이면 더 못 올린다", () => {
    expect(findStackTarget([{ x: 0, z: 0, parts: [1, 0.7, 0.5] }], 0, 0, 0.3)).toBe(-1);
  });
});
