import { expect, it } from "vitest";
import { formatPressTime } from "./format";

it.each([
  [new Date(2026, 0, 1, 3, 7, 9), "03:07:09 AM"],
  [new Date(2026, 0, 1, 15, 0, 0), "15:00:00 PM"],
])("%s → %s", (date, expected) => {
  expect(formatPressTime(date)).toBe(expected);
});
