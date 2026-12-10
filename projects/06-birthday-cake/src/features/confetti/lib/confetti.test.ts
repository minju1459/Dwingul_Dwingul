import { expect, test } from "vitest";
import { type ConfettiPiece, spawnConfettiBurst, spawnConfettiRainStep } from "./confetti";

test("burst는 개수만큼 한 점에서 위쪽으로 튄다", () => {
  const pieces: ConfettiPiece[] = [];
  spawnConfettiBurst(pieces, 50, 80, 22);
  expect(pieces).toHaveLength(22);
  for (const p of pieces) {
    expect(p.x).toBe(50);
    expect(p.y).toBe(80);
    expect(p.vy).toBeLessThan(0);
  }
});

test("rain 한 번에 지정한 개수만 더한다", () => {
  const pieces: ConfettiPiece[] = [];
  spawnConfettiRainStep(pieces, 800, 4);
  expect(pieces).toHaveLength(4);
});
