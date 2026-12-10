import { describe, expect, test } from "vitest";
import { findVariant, hexToRgb, makeCustomVariant, rgbToHex, VARIANTS, withAlpha } from "./variants";

describe("색 변환", () => {
  test("hex ↔ rgb, 세 자리 hex도 읽는다", () => {
    expect(hexToRgb("#3b2418")).toEqual({ r: 59, g: 36, b: 24 });
    expect(hexToRgb("#fff")).toEqual({ r: 255, g: 255, b: 255 });
    expect(rgbToHex(59, 36, 24)).toBe("#3b2418");
  });

  test("withAlpha는 rgba 문자열", () => {
    expect(withAlpha("#8be8c8", 0.5)).toBe("rgba(139,232,200,0.5)");
  });
});

describe("왁뿌 종류", () => {
  test("기본 세 가지, 모르는 id면 첫 번째", () => {
    expect(VARIANTS.map((v) => v.name)).toEqual(["무지개 도넛", "청사과", "초코민트"]);
    expect(findVariant("chocomint").toneHint).toBe("heavy");
    expect(findVariant("없음").id).toBe("donut");
  });

  test("직접 만든 통 모양은 겉·속 색을 그대로 쓴다", () => {
    const v = makeCustomVariant({ shape: "solid", outerColor: "#112233", innerColor: "#445566", tone: "light" });
    expect(v).toMatchObject({ id: "custom", name: "내 왁뿌", toneHint: "light", accent: "#112233" });
    expect(v.shell).toEqual({ kind: "solid", outerColor: "#112233", innerColor: "#445566" });
  });

  test("직접 만든 도넛은 속 색을 밝힌 그라데이션과 겉 색 코팅", () => {
    const v = makeCustomVariant({ shape: "donut", outerColor: "#ffffff", innerColor: "#000000", tone: "medium" });
    expect(v.shell.kind).toBe("donut");
    if (v.shell.kind !== "donut") return;
    expect(v.shell.glaze).toBe("#ffffff");
    expect(v.shell.innerColors).toEqual(["#000000", "#262626", "#000000"]);
  });
});
