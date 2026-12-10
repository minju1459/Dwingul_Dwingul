import { expect, test } from "vitest";
import { CANDLE_ANCHORS } from "../model/candleConfig";
import { makeCandle, setCandleState } from "./flameRenderer";

test("새 촛불은 켜진 상태로 시작한다", () => {
  const c = makeCandle(CANDLE_ANCHORS[0], 100);
  expect(c.state).toBe("lit");
  expect(c.stateStart).toBe(100);
  expect(c.smoke).toHaveLength(0);
});

test("끄기 시작하면 연기가 한 번에 피어오른다", () => {
  const c = makeCandle(CANDLE_ANCHORS[0], 0);
  setCandleState(c, "extinguishing", 500);
  expect(c.state).toBe("extinguishing");
  expect(c.stateStart).toBe(500);
  expect(c.smoke).toHaveLength(14);
});
