import { expect, test } from "vitest";
import { CAKE_IMAGE_SRC, CANDLE_ANCHORS } from "./candleConfig";

test("촛불 5개, 좌표는 이미지 안(0~1), 왼쪽부터 순서대로", () => {
  expect(CANDLE_ANCHORS).toHaveLength(5);
  for (const a of CANDLE_ANCHORS) {
    expect(a.x).toBeGreaterThan(0);
    expect(a.x).toBeLessThan(1);
    expect(a.y).toBeGreaterThan(0);
    expect(a.y).toBeLessThan(1);
  }
  const xs = CANDLE_ANCHORS.map((a) => a.x);
  expect(xs).toEqual([...xs].sort((a, b) => a - b));
});

test("케이크 이미지는 밑줄 이름 cake_base.png", () => {
  expect(CAKE_IMAGE_SRC).toBe("/cake_base.png");
});
