import { describe, expect, it } from "vitest";
import { formatClock } from "./formatClock";

describe("formatClock", () => {
  it.each([
    [0, 5, "오전 12:05"],
    [9, 30, "오전 9:30"],
    [12, 0, "오후 12:00"],
    [15, 7, "오후 3:07"],
    [23, 59, "오후 11:59"],
  ])("%i시 %i분 → %s", (h, m, expected) => {
    expect(formatClock(new Date(2026, 0, 1, h, m))).toBe(expected);
  });
});
