import { expect, test } from "vitest";
import { lerpRGB, type RGB } from "./color";

const GRAY: RGB = [60, 60, 70];
const BLUE: RGB = [14, 165, 233];

test("t=0이면 처음 색, t=1이면 끝 색", () => {
  expect(lerpRGB(GRAY, BLUE, 0)).toBe("rgb(60,60,70)");
  expect(lerpRGB(GRAY, BLUE, 1)).toBe("rgb(14,165,233)");
});

test("중간값은 반올림한다", () => {
  expect(lerpRGB(GRAY, BLUE, 0.5)).toBe("rgb(37,113,152)");
});

test("범위를 넘는 t는 0~1로 자른다", () => {
  expect(lerpRGB(GRAY, BLUE, -1)).toBe("rgb(60,60,70)");
  expect(lerpRGB(GRAY, BLUE, 3)).toBe("rgb(14,165,233)");
});
